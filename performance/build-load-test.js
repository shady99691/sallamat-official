// بيبني ملفات JMeter من ملف الـ smoke:
//   node build-load-test.js          ➜ sallamat-load.jmx   (كل الـ endpoints + البحث والفلاتر)
//   node build-load-test.js crud     ➜ sallamat-crud.jmx   (إنشاء مجموعة ➜ بحث ➜ حذف)
//   node build-load-test.js campaign ➜ sallamat-campaign.jmx (إنشاء حملة مسودة ➜ حذفها)
//   node build-load-test.js login    ➜ sallamat-login.jmx  (اللوجين تحت الحمل)
//   node build-load-test.js stress <steps> <step-seconds> ➜ sallamat-stress.jmx (المستخدمين بيزيدوا على مراحل لحد ما السيستم يقع)
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const mode = process.argv[2] || 'load';
const read = (name) => fs.readFileSync(path.join(dir, name), 'utf8').replace(/\r\n/g, '\n');
const xml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fail = (message) => {
    console.error(message);
    process.exit(1);
};

if (!['load', 'crud', 'campaign', 'login', 'stress'].includes(mode)) fail(`Unknown mode: ${mode}`);
if (!fs.existsSync(path.join(dir, 'users.csv'))) fail('users.csv not found. Copy users.example.csv to users.csv');

const accounts = new Set(read('users.csv').split('\n').slice(1).map((l) => l.split(',')[0].trim()).filter(Boolean)).size;
if (!accounts) fail('users.csv has no accounts');

// ============= أجزاء مشتركة من ملف الـ smoke (اللوجين والإعدادات في مكان واحد) =============
const smoke = read('sallamat-smoke.jmx');
const between = (from, to) => {
    const a = smoke.indexOf(from);
    const b = smoke.indexOf(to);
    if (a < 0 || b < 0) fail(`sallamat-smoke.jmx changed: cannot find ${from} / ${to}`);
    return smoke.slice(a, b);
};

const config = between('        <CSVDataSet', '        <OnceOnlyController').replace(/^ {8}/gm, '      ').trimEnd();
const loginSamplers = between('          <HTTPSamplerProxy guiclass="HttpTestSampleGui" testclass="HTTPSamplerProxy" testname="01 GET csrf">', '        <GenericController')
    .replace(/\n        <\/hashTree>\s*$/, '')
    .trimEnd();
const apiConfig = between('          <HeaderManager guiclass="HeaderPanel" testclass="HeaderManager" testname="API headers">', '          <HTTPSamplerProxy guiclass="HttpTestSampleGui" testclass="HTTPSamplerProxy" testname="04 GET customers">')
    .trimEnd();
const sharedTokenConfig = apiConfig.replace('Bearer ${token}', 'Bearer ${__P(token,NOT_FOUND)}');

// لوجين مرة واحدة + مشاركة التوكن مع كل المستخدمين
const shareToken = `            <JSR223PostProcessor guiclass="TestBeanGUI" testclass="JSR223PostProcessor" testname="Share token with all users">
              <stringProp name="scriptLanguage">groovy</stringProp>
              <stringProp name="script">props.put("token", vars.get("token") ?: "NOT_FOUND")</stringProp>
            </JSR223PostProcessor>
            <hashTree/>
`;
const at = loginSamplers.lastIndexOf('            <ResponseAssertion', loginSamplers.indexOf('testname="Session has a user">'));
const setupSamplers = loginSamplers.slice(0, at) + shareToken + loginSamplers.slice(at);

const loop = (loops) => `        <elementProp name="ThreadGroup.main_controller" elementType="LoopController" guiclass="LoopControlPanel" testclass="LoopController" testname="Loop Controller">
          <boolProp name="LoopController.continue_forever">false</boolProp>
          <stringProp name="LoopController.loops">${loops}</stringProp>
        </elementProp>`;

const setupGroup = `      <SetupThreadGroup guiclass="SetupThreadGroupGui" testclass="SetupThreadGroup" testname="Login once">
        <stringProp name="ThreadGroup.on_sample_error">stoptest</stringProp>
${loop(1)}
        <stringProp name="ThreadGroup.num_threads">1</stringProp>
        <stringProp name="ThreadGroup.ramp_time">1</stringProp>
      </SetupThreadGroup>
      <hashTree>
${setupSamplers}
      </hashTree>`;

const userGroup = ({ users, rampup, loops, duration, body }) => `      <ThreadGroup guiclass="ThreadGroupGui" testclass="ThreadGroup" testname="Users">
        <stringProp name="ThreadGroup.on_sample_error">continue</stringProp>
${loop(loops)}
        <stringProp name="ThreadGroup.num_threads">${users}</stringProp>
        <stringProp name="ThreadGroup.ramp_time">${rampup}</stringProp>
        <boolProp name="ThreadGroup.same_user_on_next_iteration">true</boolProp>${duration ? `
        <boolProp name="ThreadGroup.scheduler">true</boolProp>
        <stringProp name="ThreadGroup.duration">${duration}</stringProp>` : ''}
      </ThreadGroup>
      <hashTree>
${body}
      </hashTree>`;

function write(file, name, groups, serialize = true) {
    fs.writeFileSync(path.join(dir, file), `<?xml version="1.0" encoding="UTF-8"?>
<jmeterTestPlan version="1.2" properties="5.0" jmeter="5.6.3">
  <hashTree>
    <TestPlan guiclass="TestPlanGui" testclass="TestPlan" testname="${name}">
      <elementProp name="TestPlan.user_defined_variables" elementType="Arguments" guiclass="ArgumentsPanel" testclass="Arguments" testname="User Defined Variables">
        <collectionProp name="Arguments.arguments"/>
      </elementProp>
      <boolProp name="TestPlan.serialize_threadgroups">${serialize}</boolProp>
    </TestPlan>
    <hashTree>
${config}
${groups.join('\n')}
    </hashTree>
  </hashTree>
</jmeterTestPlan>
`);
}

const sampler = ({ name, urlPath, method = 'GET', body, children = '' }) => `          <HTTPSamplerProxy guiclass="HttpTestSampleGui" testclass="HTTPSamplerProxy" testname="${xml(name)}">${body ? `
            <boolProp name="HTTPSampler.postBodyRaw">true</boolProp>
            <elementProp name="HTTPsampler.Arguments" elementType="Arguments">
              <collectionProp name="Arguments.arguments">
                <elementProp name="" elementType="HTTPArgument">
                  <boolProp name="HTTPArgument.always_encode">false</boolProp>
                  <stringProp name="Argument.value">${xml(body)}</stringProp>
                  <stringProp name="Argument.metadata">=</stringProp>
                </elementProp>
              </collectionProp>
            </elementProp>` : `
            <elementProp name="HTTPsampler.Arguments" elementType="Arguments">
              <collectionProp name="Arguments.arguments"/>
            </elementProp>`}
            <stringProp name="HTTPSampler.domain">\${__P(api,api.demo.sallamaat.com)}</stringProp>
            <stringProp name="HTTPSampler.path">${xml(urlPath)}</stringProp>
            <stringProp name="HTTPSampler.method">${method}</stringProp>
            <boolProp name="HTTPSampler.follow_redirects">true</boolProp>
            <boolProp name="HTTPSampler.use_keepalive">true</boolProp>
          </HTTPSamplerProxy>
${children ? `          <hashTree>\n${children}\n          </hashTree>` : '          <hashTree/>'}`;

// SLA اختياري: أي طلب أبطأ من sla ملي ثانية يتحسب خطأ (0 = مقفول). في الـ stress ده بيخلي الاختبار يقف لما السيستم يبطّأ مش بس لما يقع
const slaAssertion = `          <DurationAssertion guiclass="DurationAssertionGui" testclass="DurationAssertion" testname="SLA (ms)">
            <stringProp name="DurationAssertion.duration">\${__P(sla,0)}</stringProp>
          </DurationAssertion>
          <hashTree/>`;

// ============= الـ endpoints (للـ load والـ stress) =============
function buildRequests() {
    // طلبات مش مناسبة للحمل (تصدير ملفات، خروج، أي حاجة ممكن تبعت رسائل)
    const SKIP = /(export|download|logout|signout|send|auto-sync)/i;
    const files = ['endpoints.txt', 'search-endpoints.txt'].filter((f) => fs.existsSync(path.join(dir, f)));
    if (!files.includes('endpoints.txt')) fail('endpoints.txt not found. Run first: node capture-endpoints.js');

    const lines = [...new Set(files.flatMap((f) => read(f).split('\n')).map((l) => l.trim()).filter((l) => l.startsWith('/')))];
    const skipped = lines.filter((l) => SKIP.test(l));
    const endpoints = lines.filter((l) => !SKIP.test(l));
    if (!endpoints.length) fail('No endpoints to test');

    const used = new Map();
    const label = (line) => {
        const [pathname, query = ''] = line.split('?');
        let name = pathname.replace(/\/(\d+|[0-9a-f]{8}-[0-9a-f-]{27,})(?=\/|$)/gi, '/{id}');
        const params = [...new URLSearchParams(query)];
        const parts = params
            .filter(([k, v]) => v && (k.startsWith('filter') || k === 'search' || k === 'sort'))
            .map(([k, v]) => (k === 'sort' ? `sort=${v}` : k));
        if (parts.length) name += ` ? ${parts.join(' + ')}`;
        const page = new URLSearchParams(query).get('page');
        if (page && page !== '1') name += ` (page ${page})`;
        const count = (used.get(name) || 0) + 1;
        used.set(name, count);
        return count > 1 ? `GET ${name} #${count}` : `GET ${name}`;
    };

    const requests = endpoints.map((line) => sampler({
        name: label(line),
        urlPath: line.replace(/\[/g, '%5B').replace(/\]/g, '%5D').replace(/ /g, '%20').replace(/\|/g, '%7C'),
    })).join('\n');
    return { requests, endpoints, skipped };
}

// كل لفة (كل الصفحات ورا بعض) جوه Transaction ➜ في التقرير سطر "00 Full cycle" = وقت الدورة الكاملة لكل مستخدم
// من غير وقت التفكير (includeTimers = false)
const fullCycle = (requests) => `          <TransactionController guiclass="TransactionControllerGui" testclass="TransactionController" testname="00 Full cycle (all pages, no think time)">
            <boolProp name="TransactionController.includeTimers">false</boolProp>
            <boolProp name="TransactionController.parent">false</boolProp>
          </TransactionController>
          <hashTree>
${requests}
          </hashTree>`;

// ============= load =============
function buildLoad() {
    const built = buildRequests();
    const { endpoints, skipped } = built;
    const requests = fullCycle(built.requests);
    const timing = { users: '${__P(users,5)}', rampup: '${__P(rampup,60)}', loops: -1, duration: '${__P(duration,300)}' };

    if (accounts > 1) {
        // أكتر من حساب ➜ كل مستخدم يعمل لوجين بحسابه (مرة واحدة)
        const login = `        <OnceOnlyController guiclass="OnceOnlyControllerGui" testclass="OnceOnlyController" testname="Login (own account)"/>
        <hashTree>
          <ResultAction guiclass="StatusActionGui" testclass="ResultAction" testname="Stop this user if login fails">
            <intProp name="OnError.action">1</intProp>
          </ResultAction>
          <hashTree/>
${loginSamplers}
        </hashTree>
        <GenericController guiclass="LogicControllerGui" testclass="GenericController" testname="Pages"/>
        <hashTree>
${apiConfig}
${slaAssertion}
${requests}
        </hashTree>`;
        write('sallamat-load.jmx', 'Sallamat - Load (multiple accounts)', [userGroup({ ...timing, body: login })]);
        console.log(`Multiple accounts mode: ${accounts} accounts, each user logs in once`);
    } else {
        write('sallamat-load.jmx', 'Sallamat - Load / Stress', [setupGroup, userGroup({ ...timing, body: `${sharedTokenConfig}\n${slaAssertion}\n${requests}` })]);
    }
    console.log(`sallamat-load.jmx built with ${endpoints.length} endpoints`);
    if (skipped.length) console.log(`Skipped (not safe under load):\n  ${skipped.join('\n  ')}`);
}

// ============= مشترك بين اختبارات الكتابة (crud و campaign) =============
// اسم فريد PERF_<وقت>_<رقم المستخدم> لكل طلب إنشاء + تصفير الـ id القديم
const uniqueName = (nameVar, idVar) => `          <JSR223PreProcessor guiclass="TestBeanGUI" testclass="JSR223PreProcessor" testname="Unique name">
            <stringProp name="scriptLanguage">groovy</stringProp>
            <stringProp name="script">vars.put("${nameVar}", "PERF_" + System.currentTimeMillis() + "_" + ctx.getThreadNum()); vars.put("${idVar}", "NOT_FOUND")</stringProp>
          </JSR223PreProcessor>
          <hashTree/>
          <HeaderManager guiclass="HeaderPanel" testclass="HeaderManager" testname="JSON body">
            <collectionProp name="HeaderManager.headers">
              <elementProp name="" elementType="Header">
                <stringProp name="Header.name">Content-Type</stringProp>
                <stringProp name="Header.value">application/json</stringProp>
              </elementProp>
            </collectionProp>
          </HeaderManager>
          <hashTree/>`;
// أي 2xx مقبول (201 للإنشاء)
const writeConfig = sharedTokenConfig
    .replace('<stringProp name="1">200</stringProp>', '<stringProp name="1">2\\d\\d</stringProp>')
    .replace('<intProp name="Assertion.test_type">8</intProp>', '<intProp name="Assertion.test_type">1</intProp>');

// ============= crud: مجموعات العملاء بس، وبيمسح اللي هو عمله بس =============
function buildCrud() {
    const newName = uniqueName('groupName', 'groupId');
    // الـ id بيتاخد من الصف اللي اسمه مطابق للاسم اللي اتعمل دلوقتي ➜ مستحيل يمسح مجموعة تانية
    const findId = `          <JSONPostProcessor guiclass="JSONPostProcessorGui" testclass="JSONPostProcessor" testname="Id of my group only">
            <stringProp name="JSONPostProcessor.referenceNames">groupId</stringProp>
            <stringProp name="JSONPostProcessor.jsonPathExprs">$.data.data[?(@.name=='\${groupName}')].id</stringProp>
            <stringProp name="JSONPostProcessor.match_numbers">1</stringProp>
            <stringProp name="JSONPostProcessor.defaultValues">NOT_FOUND</stringProp>
          </JSONPostProcessor>
          <hashTree/>`;
    // 201 مقبول كمان للإنشاء
    const requests = [
        sampler({ name: 'POST create group', urlPath: '/api/customer-groups', method: 'POST', body: '{"name":"${groupName}"}', children: newName }),
        sampler({ name: 'GET search created group', urlPath: '/api/customer-groups?page=1&paginate=100&filter%5Bname%5D=${groupName}', children: findId }),
        `          <IfController guiclass="IfControllerPanel" testclass="IfController" testname="Only if my group was found">
            <stringProp name="IfController.condition">\${__groovy(vars.get("groupId") != "NOT_FOUND")}</stringProp>
            <boolProp name="IfController.useExpression">true</boolProp>
          </IfController>
          <hashTree>
${sampler({ name: 'DELETE my group', urlPath: '/api/customer-groups/${groupId}', method: 'DELETE' })}
          </hashTree>`,
    ].join('\n');

    write('sallamat-crud.jmx', 'Sallamat - Create and delete groups', [
        setupGroup,
        userGroup({ users: '${__P(users,1)}', rampup: '${__P(rampup,5)}', loops: '${__P(loops,3)}', body: `${writeConfig}\n${requests}` }),
    ]);
    console.log('sallamat-crud.jmx built');
}

// ============= campaign: POST /api/campaign (مسودة بس) وبيمسح اللي هو عمله بس =============
// الأمان: save_as_draft: true ومن غير قالب ولا مستلمين ➜ مفيش أي رسالة بتتبعت ولا رصيد بيتصرف
function buildCampaign() {
    // الـ id من رد الإنشاء نفسه ➜ مستحيل يمسح حملة تانية
    const createdId = `          <JSONPostProcessor guiclass="JSONPostProcessorGui" testclass="JSONPostProcessor" testname="Id of my campaign">
            <stringProp name="JSONPostProcessor.referenceNames">campaignId</stringProp>
            <stringProp name="JSONPostProcessor.jsonPathExprs">$.data.id</stringProp>
            <stringProp name="JSONPostProcessor.match_numbers">1</stringProp>
            <stringProp name="JSONPostProcessor.defaultValues">NOT_FOUND</stringProp>
          </JSONPostProcessor>
          <hashTree/>
          <JSR223Assertion guiclass="TestBeanGUI" testclass="JSR223Assertion" testname="Saved as a draft with no recipients">
            <stringProp name="scriptLanguage">groovy</stringProp>
            <stringProp name="cacheKey">true</stringProp>
            <stringProp name="script">${xml(`def data = null
try { data = new groovy.json.JsonSlurper().parseText(prev.getResponseDataAsString().trim())?.data } catch (ignored) {}
if (data?.name != vars.get("campaignName") || data?.status != "\\u0645\\u0633\\u0648\\u062f\\u0629" || data?.customers_count != 0) {
    AssertionResult.setFailure(true)
    AssertionResult.setFailureMessage("Campaign was not saved as a draft with 0 recipients")
}`)}</stringProp>
          </JSR223Assertion>
          <hashTree/>`;
    const requests = [
        sampler({
            name: 'POST create campaign (draft)',
            urlPath: '/api/campaign',
            method: 'POST',
            body: '{"name":"${campaignName}","save_as_draft":true}',
            children: `${uniqueName('campaignName', 'campaignId')}\n${createdId}`,
        }),
        `          <IfController guiclass="IfControllerPanel" testclass="IfController" testname="Only if my campaign was created">
            <stringProp name="IfController.condition">\${__groovy(vars.get("campaignId") != "NOT_FOUND")}</stringProp>
            <boolProp name="IfController.useExpression">true</boolProp>
          </IfController>
          <hashTree>
${sampler({ name: 'DELETE my campaign', urlPath: '/api/campaign/${campaignId}', method: 'DELETE' })}
          </hashTree>`,
    ].join('\n');

    write('sallamat-campaign.jmx', 'Sallamat - Create campaign (drafts)', [
        setupGroup,
        userGroup({ users: '${__P(users,3)}', rampup: '${__P(rampup,5)}', loops: '${__P(loops,5)}', body: `${writeConfig}\n${requests}` }),
    ]);
    console.log('sallamat-campaign.jmx built');
}

// ============= login =============
function buildLogin() {
    write('sallamat-login.jmx', 'Sallamat - Login under load', [
        userGroup({ users: '${__P(users,3)}', rampup: '${__P(rampup,60)}', loops: 1, body: loginSamplers.replace(/^ {2}/gm, '') }),
    ]);
    console.log(`sallamat-login.jmx built (${accounts} account(s) in users.csv)`);
    if (accounts === 1) console.log('WARNING: one account only. Many logins in a short time get rejected, keep users low and ramp-up long.');
}

// ============= stress: المستخدمين بيزيدوا على مراحل لحد ما الأخطاء تعدي الحد =============
function buildStress() {
    const steps = Number(process.argv[3] || 6);
    const stepSeconds = Number(process.argv[4] || 120);
    if (!Number.isInteger(steps) || steps < 1 || steps > 20) fail('steps must be 1-20');
    if (!Number.isInteger(stepSeconds) || stepSeconds < 30) fail('step seconds must be 30 or more');
    const { requests, endpoints, skipped } = buildRequests();

    // كل 50 طلب: لو نسبة الأخطاء عدّت maxerrors% ➜ الاختبار بيقف لوحده (دي نقطة الانهيار)
    const guardScript = `def max = props.getProperty("maxerrors", "10") as double
synchronized (props) {
    long n = (props.getProperty("stress.n", "0") as long) + 1
    long e = (props.getProperty("stress.e", "0") as long) + (sampleResult.isSuccessful() ? 0 : 1)
    if (n >= 50) {
        double rate = e * 100.0 / n
        int active = org.apache.jmeter.threads.JMeterContextService.getNumberOfThreads()
        log.info(String.format("STRESS window: %d users, %.1f%% errors", active, rate))
        if (rate > max && props.getProperty("stress.stopped") == null) {
            props.setProperty("stress.stopped", "1")
            String msg = String.format("STRESS STOP: %.1f%% errors with %d active users (limit %.0f%%)", rate, active, max)
            log.warn(msg)
            println("\\n" + msg)
            sampleResult.setStopTest(true)
        }
        n = 0
        e = 0
    }
    props.setProperty("stress.n", n as String)
    props.setProperty("stress.e", e as String)
}`;
    const guard = `          <JSR223Listener guiclass="TestBeanGUI" testclass="JSR223Listener" testname="Stop when errors pass the limit">
            <stringProp name="scriptLanguage">groovy</stringProp>
            <stringProp name="cacheKey">true</stringProp>
            <stringProp name="script">${xml(guardScript)}</stringProp>
          </JSR223Listener>
          <hashTree/>`;

    // الـ setup (اللوجين) بيخلص الأول، وبعدين كل مرحلة بتبدأ بعد اللي قبلها بـ stepSeconds وكلهم بيخلصوا مع بعض
    const groups = [setupGroup];
    for (let i = 1; i <= steps; i++) {
        const group = userGroup({
            users: '${__P(stepusers,5)}',
            rampup: '${__P(rampup,10)}',
            loops: -1,
            duration: String((steps - i + 1) * stepSeconds),
            body: `${sharedTokenConfig}\n${slaAssertion}\n${guard}\n${requests}`,
        })
            .replace('testname="Users"', `testname="Step ${i}"`)
            .replace('<stringProp name="ThreadGroup.duration">', `<stringProp name="ThreadGroup.delay">${(i - 1) * stepSeconds}</stringProp>\n        <stringProp name="ThreadGroup.duration">`);
        groups.push(group);
    }
    write('sallamat-stress.jmx', 'Sallamat - Stress (step load)', groups, false);
    console.log(`sallamat-stress.jmx built: ${steps} steps x ${stepSeconds}s, ${endpoints.length} endpoints`);
    if (skipped.length) console.log(`Skipped (not safe under load):\n  ${skipped.join('\n  ')}`);
}

({ load: buildLoad, crud: buildCrud, campaign: buildCampaign, login: buildLogin, stress: buildStress })[mode]();
