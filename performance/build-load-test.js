// بيحوّل endpoints.txt لملف JMeter: sallamat-load.jmx (طلب لكل endpoint ➜ سطر لكل endpoint في التقرير)
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const input = path.join(dir, 'endpoints.txt');
if (!fs.existsSync(input)) {
    console.error('endpoints.txt not found. Run first: node performance/capture-endpoints.js');
    process.exit(1);
}

// طلبات مش مناسبة للحمل (تصدير ملفات، خروج، أي حاجة ممكن تبعت رسائل)
const SKIP = /(export|download|logout|signout|send)/i;
const xml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const lines = fs.readFileSync(input, 'utf8').split(/\r?\n/).map((l) => l.trim()).filter((l) => l.startsWith('/'));
const skipped = lines.filter((l) => SKIP.test(l));
const endpoints = lines.filter((l) => !SKIP.test(l));
if (!endpoints.length) {
    console.error('No endpoints to test in endpoints.txt');
    process.exit(1);
}

const used = new Map();
function label(line) {
    const [pathname, query = ''] = line.split('?');
    let name = pathname.replace(/\/(\d+|[0-9a-f]{8}-[0-9a-f-]{27,})(?=\/|$)/gi, '/{id}');
    const decoded = decodeURIComponent(query);
    const filters = [...decoded.matchAll(/(?:^|&)(filter\[[^\]]+\]|sort|search)=/g)].map((m) => m[1]);
    if (filters.length) name += ` ? ${filters.join(' + ')}`;
    const count = (used.get(name) || 0) + 1;
    used.set(name, count);
    return count > 1 ? `GET ${name} #${count}` : `GET ${name}`;
}

const sampler = (line) => `          <HTTPSamplerProxy guiclass="HttpTestSampleGui" testclass="HTTPSamplerProxy" testname="${xml(label(line))}">
            <elementProp name="HTTPsampler.Arguments" elementType="Arguments">
              <collectionProp name="Arguments.arguments"/>
            </elementProp>
            <stringProp name="HTTPSampler.domain">\${__P(api,api.demo.sallamaat.com)}</stringProp>
            <stringProp name="HTTPSampler.path">${xml(line.replace(/\[/g, '%5B').replace(/\]/g, '%5D').replace(/ /g, '%20').replace(/\|/g, '%7C'))}</stringProp>
            <stringProp name="HTTPSampler.method">GET</stringProp>
            <boolProp name="HTTPSampler.follow_redirects">true</boolProp>
            <boolProp name="HTTPSampler.use_keepalive">true</boolProp>
          </HTTPSamplerProxy>
          <hashTree/>`;

// نبني على ملف الـ smoke عشان اللوجين والإعدادات تفضل في مكان واحد
const smoke = fs.readFileSync(path.join(dir, 'sallamat-smoke.jmx'), 'utf8').replace(/\r\n/g, '\n');
const between = (from, to) => {
    const a = smoke.indexOf(from);
    const b = smoke.indexOf(to);
    if (a < 0 || b < 0) throw new Error(`sallamat-smoke.jmx changed: cannot find ${from} / ${to}`);
    return smoke.slice(a, b);
};

const config = between('        <CSVDataSet', '        <OnceOnlyController');
const loginSamplers = between('          <HTTPSamplerProxy guiclass="HttpTestSampleGui" testclass="HTTPSamplerProxy" testname="01 GET csrf">', '        <GenericController')
    .replace(/\n        <\/hashTree>\s*$/, '');
const apiConfig = between('          <HeaderManager guiclass="HeaderPanel" testclass="HeaderManager" testname="API headers">', '          <HTTPSamplerProxy guiclass="HttpTestSampleGui" testclass="HTTPSamplerProxy" testname="04 GET customers">')
    .replace('Bearer ${token}', 'Bearer ${__P(token,NOT_FOUND)}');

const shareToken = `          <JSR223PostProcessor guiclass="TestBeanGUI" testclass="JSR223PostProcessor" testname="Share token with all users">
            <stringProp name="scriptLanguage">groovy</stringProp>
            <stringProp name="script">props.put("token", vars.get("token") ?: "NOT_FOUND")</stringProp>
          </JSR223PostProcessor>
          <hashTree/>
`;
// الـ extractor بتاع التوكن موجود تحت "03 GET session" ➜ نضيف بعده مشاركة التوكن
const marker = 'testname="Session has a user">';
const at = loginSamplers.lastIndexOf('            <ResponseAssertion', loginSamplers.indexOf(marker));
const setupSamplers = loginSamplers.slice(0, at) + shareToken.replace(/^/gm, '  ').trimEnd() + '\n' + loginSamplers.slice(at);

const loop = (loops) => `        <elementProp name="ThreadGroup.main_controller" elementType="LoopController" guiclass="LoopControlPanel" testclass="LoopController" testname="Loop Controller">
          <boolProp name="LoopController.continue_forever">false</boolProp>
          <stringProp name="LoopController.loops">${loops}</stringProp>
        </elementProp>`;

const plan = `<?xml version="1.0" encoding="UTF-8"?>
<jmeterTestPlan version="1.2" properties="5.0" jmeter="5.6.3">
  <hashTree>
    <TestPlan guiclass="TestPlanGui" testclass="TestPlan" testname="Sallamat - Load / Stress">
      <elementProp name="TestPlan.user_defined_variables" elementType="Arguments" guiclass="ArgumentsPanel" testclass="Arguments" testname="User Defined Variables">
        <collectionProp name="Arguments.arguments"/>
      </elementProp>
      <boolProp name="TestPlan.serialize_threadgroups">true</boolProp>
    </TestPlan>
    <hashTree>
${config.replace(/^ {8}/gm, '      ').trimEnd()}
      <SetupThreadGroup guiclass="SetupThreadGroupGui" testclass="SetupThreadGroup" testname="Login once">
        <stringProp name="ThreadGroup.on_sample_error">stoptest</stringProp>
${loop(1)}
        <stringProp name="ThreadGroup.num_threads">1</stringProp>
        <stringProp name="ThreadGroup.ramp_time">1</stringProp>
      </SetupThreadGroup>
      <hashTree>
${setupSamplers.trimEnd()}
      </hashTree>
      <ThreadGroup guiclass="ThreadGroupGui" testclass="ThreadGroup" testname="Users">
        <stringProp name="ThreadGroup.on_sample_error">continue</stringProp>
${loop(-1)}
        <stringProp name="ThreadGroup.num_threads">\${__P(users,5)}</stringProp>
        <stringProp name="ThreadGroup.ramp_time">\${__P(rampup,60)}</stringProp>
        <boolProp name="ThreadGroup.same_user_on_next_iteration">true</boolProp>
        <boolProp name="ThreadGroup.scheduler">true</boolProp>
        <stringProp name="ThreadGroup.duration">\${__P(duration,300)}</stringProp>
      </ThreadGroup>
      <hashTree>
${apiConfig.trimEnd()}
${endpoints.map(sampler).join('\n')}
      </hashTree>
    </hashTree>
  </hashTree>
</jmeterTestPlan>
`;

fs.writeFileSync(path.join(dir, 'sallamat-load.jmx'), plan);
console.log(`sallamat-load.jmx built with ${endpoints.length} endpoints`);
if (skipped.length) console.log(`Skipped (not safe under load):\n  ${skipped.join('\n  ')}`);
