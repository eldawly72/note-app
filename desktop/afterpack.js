const fs=require('fs'),path=require('path');
exports.default=async function(ctx){
  const R=await import('resedit');
  const exe=path.join(ctx.appOutDir,'Note.exe');
  const alt=fs.readdirSync(ctx.appOutDir).filter(f=>f.endsWith('.exe'));
  const target=fs.existsSync(exe)?exe:path.join(ctx.appOutDir,alt[0]);
  const data=fs.readFileSync(target);
  const pe=R.NtExecutable.from(data);const res=R.NtExecutableResource.from(pe);
  const ico=R.Data.IconFile.from(fs.readFileSync(path.join(__dirname,'build/icon.ico')));
  const groups=R.Resource.IconGroupEntry.fromEntries(res.entries);
  const gid=groups.length?groups[0].id:1,lang=groups.length?groups[0].lang:1033;
  R.Resource.IconGroupEntry.replaceIconsForResource(res.entries,gid,lang,ico.icons.map(i=>i.data));
  const vi=R.Resource.VersionInfo.fromEntries(res.entries)[0];
  if(vi){vi.setStringValues({lang:1033,codepage:1200},{FileDescription:'Note',ProductName:'Note',CompanyName:'Note',LegalCopyright:'',OriginalFilename:'Note.exe',InternalName:'Note'});vi.outputToResourceEntries(res.entries)}
  res.outputResource(pe);fs.writeFileSync(target,Buffer.from(pe.generate()));
  console.log('icon patched',target);
};
