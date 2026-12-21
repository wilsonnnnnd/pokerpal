const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { createRequire } = require('node:module');
const req = createRequire(path.join(process.cwd(), 'package.json'));
(async () => {
  const css = req('css-select');
  const rect = { type:'tag', name:'rect', attribs:{class:'highlight',id:'sample'}, children:[],parent:null };
  assert.equal(css.is(rect,'rect.highlight#sample'),true);
  assert.equal(css.is(rect,'circle.highlight'),false);
  const cssWhat = req('css-what');
  assert.deepEqual(cssWhat.parse(cssWhat.stringify(cssWhat.parse('svg > rect.highlight'))),cssWhat.parse('svg > rect.highlight'));
  const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR5kAAAAASUVORK5CYII=','base64');
  for(const metroPath of ['node_modules/metro/src/Assets.js','node_modules/@expo/metro/node_modules/metro/src/Assets.js']) {
    assert.deepEqual(require(path.join(process.cwd(),metroPath)).getAssetSize('png',png,'control.png'),{width:1,height:1});
    assert.throws(()=>require(path.join(process.cwd(),metroPath)).getAssetSize('png',Buffer.alloc(0),'empty.png'));
  }
  const simplePlist=req('simple-plist');
  const object={CFBundleName:'PokerPal',Enabled:true,Count:2};
  assert.deepEqual(simplePlist.parse(simplePlist.stringify(object)),object);
  const realImage=path.join(process.cwd(),'src/assets/PokerPal.png');
  for(const metroPath of ['node_modules/metro/src/Assets.js','node_modules/@expo/metro/node_modules/metro/src/Assets.js']) {
    const data=await require(path.join(process.cwd(),metroPath)).getAssetData(realImage,'src/assets',[],'android','/assets');
    assert.equal(data.width,718); assert.equal(data.height,718);
  }
  const globReq=createRequire(req.resolve('@expo/config/package.json'));
  const glob=globReq('glob');
  assert.ok(glob.globSync('package.json',{cwd:process.cwd()}).includes('package.json'));
  assert.ok((await glob.glob('package.json',{cwd:process.cwd()})).includes('package.json'));
  const min=req('minimatch');
  const match=typeof min==='function'?min:min.minimatch;
  assert.equal(match('src/App.tsx','src/*.{ts,tsx}'),true);
  assert.equal(match('src/App.js','src/*.{ts,tsx}'),false);
  const semver=req('semver');
  assert.equal(semver.satisfies('54.0.38','^54.0.0'),true);
  assert.equal(semver.satisfies('55.0.0','^54.0.0'),false);
  for(const name of ['react-native-reanimated','react-native-worklets']) {
    const local=createRequire(req.resolve(name+'/package.json'));
    assert.equal(local('semver/package.json').version,'7.8.6');
  }
  const postcss=req('postcss');
  assert.equal(postcss.parse('a { color: red }').first.selector,'a');
  const tarReq=createRequire(req.resolve('expo/package.json'));
  const tar=tarReq('tar');
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'pokerpal-tar-control-'));
  try {
    fs.writeFileSync(path.join(tmp,'control.txt'),'pokerpal');
    await tar.c({cwd:tmp,file:path.join(tmp,'control.tgz')},['control.txt']);
    fs.mkdirSync(path.join(tmp,'out'));
    await tar.x({cwd:path.join(tmp,'out'),file:path.join(tmp,'control.tgz')});
    assert.equal(fs.readFileSync(path.join(tmp,'out','control.txt'),'utf8'),'pokerpal');
  } finally {fs.rmSync(tmp,{recursive:true,force:true});}
  const firestoreReq=createRequire(req.resolve('@firebase/firestore/package.json'));
  assert.equal(firestoreReq('@grpc/grpc-js/package.json').version,'1.14.7');
  assert.equal(typeof firestoreReq('@grpc/grpc-js').Client,'function');
  const firebase=req('firebase/app');
  const firestore=req('firebase/firestore');
  const app=firebase.initializeApp({projectId:'pokerpal-local-compatibility',apiKey:'local-test-key'},'compatibility');
  const db=firestore.initializeFirestore(app,{ignoreUndefinedProperties:true});
  assert.equal(firestore.doc(db,'controls','one').path,'controls/one');
  await firestore.terminate(db); await firebase.deleteApp(app);
  console.log('PASS: CSS selector consumer, both Metro image consumers, plist round-trip, glob sync/async, minimatch, pinned semver consumers, PostCSS, tar round-trip, Firestore initialization without network requests.');
})().catch(error=>{console.error(error);process.exitCode=1;});
