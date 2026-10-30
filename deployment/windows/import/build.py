"""Package the verified Runflare backup with the additive Windows importer; never put output in Git."""
import hashlib,json,pathlib,shutil,zipfile
ROOT=pathlib.Path(__file__).resolve().parents[3]
SOURCE=ROOT/'.local-backups/Runflare-Full-Backup-20261030.backup'
REPORT=ROOT/'.local-backups/Runflare-Full-Backup-20261030.report.json'
STAGE=ROOT/'.local-backups/Hozurak-Import-20261030'
def main():
    report=json.loads(REPORT.read_text(encoding='utf-8'))
    digest=hashlib.sha256(SOURCE.read_bytes()).hexdigest()
    if digest!=report['nativeBackupSha256'] or not report['restorePassed'] or not report['contentMatchesExport']:
        raise RuntimeError('Source backup has not passed restore and content validation')
    if STAGE.exists():raise RuntimeError('Import package output already exists; preserve the previous package')
    STAGE.mkdir()
    for name in ['Import.ps1','Merge.cjs','START-IMPORT.cmd','README-fa.txt']:
        shutil.copy2(ROOT/'deployment/windows/import'/name,STAGE/name)
    shutil.copy2(ROOT/'scripts/transfer-database.cjs',STAGE/'transfer-database.cjs')
    shutil.copy2(SOURCE,STAGE/SOURCE.name)
    info={'file':SOURCE.name,'sha256':digest,'sourceDatabase':report['sourceDatabase'],'counts':report['counts'],'toolHashes':{}}
    for name in ['Import.ps1','Merge.cjs','transfer-database.cjs']:
        info['toolHashes'][name]=hashlib.sha256((STAGE/name).read_bytes()).hexdigest()
    (STAGE/'backup-info.json').write_text(json.dumps(info,indent=2),encoding='utf-8')
    output=ROOT/'.local-backups/Hozurak-Safe-Import-20261030.zip'
    with zipfile.ZipFile(output,'w',zipfile.ZIP_DEFLATED) as archive:
        for file in STAGE.iterdir():archive.write(file,'Hozurak-Import/'+file.name)
    with zipfile.ZipFile(output) as archive:
        assert archive.testzip() is None
        assert hashlib.sha256(archive.read('Hozurak-Import/'+SOURCE.name)).hexdigest()==digest
    print(output,output.stat().st_size,'bytes')
if __name__=='__main__':main()
