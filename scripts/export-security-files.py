import json, pathlib, re, shutil

root = pathlib.Path('supabase/security-export-2026-10-09')
data = json.loads(pathlib.Path('/tmp/cpm-updated-metadata.json').read_text())
def qi(s): return '"' + s.replace('"','""') + '"'
policies = ['-- Current definitions after hardening. Reference export; not a migration.']
for t in data['tables']:
    if t['schema'] in ('public','storage') and t['relkind'] in ('r','p'):
        name = qi(t['schema'])+'.'+qi(t['name'])
        policies.append('ALTER TABLE '+name+(' ENABLE' if t['rls_enabled'] else ' DISABLE')+' ROW LEVEL SECURITY;')
        policies.append('ALTER TABLE '+name+(' FORCE' if t['rls_forced'] else ' NO FORCE')+' ROW LEVEL SECURITY;')
for p in data['policies']:
    roles=', '.join(qi(r) for r in p['roles'][1:-1].split(','))
    sql=f"CREATE POLICY {qi(p['policyname'])} ON {qi(p['schemaname'])}.{qi(p['tablename'])}\n  AS {p['permissive']} FOR {p['cmd']} TO {roles}"
    if p['qual']: sql+='\n  USING ('+p['qual']+')'
    if p['with_check']: sql+='\n  WITH CHECK ('+p['with_check']+')'
    policies.append(sql+';')
(root/'policies.sql').write_text('\n\n'.join(policies)+'\n')
(root/'metadata.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
(root/'functions.sql').write_text('-- Current functions; reference export only.\n\n'+'\n\n'.join(f"-- Owner: {f['owner']}; ACL: {f['proacl']}\n{f['definition']}" for f in data['functions']))
grants=['-- Actual table grants. Column grants and defaults are in metadata.json.']
for g in data['grants']:
    role='PUBLIC' if g['grantee']=='PUBLIC' else qi(g['grantee'])
    grants.append(f"GRANT {g['privilege_type']} ON TABLE {qi(g['table_schema'])}.{qi(g['table_name'])} TO {role}"+(' WITH GRANT OPTION' if g['is_grantable'] else '')+';')
(root/'grants.sql').write_text('\n'.join(grants)+'\n')
structure=['# Estrutura atual após correção de RLS','',f"Projeto: {data['project_ref']}. Extração: {data['extracted_at']}.",'','Metadados sem registros. Não é dump restaurável. Storage e detalhes completos em metadata.json.']
for t in data['tables']:
    if t['schema']!='public': continue
    structure.extend(['',f"## public.{t['name']}",'',f"Owner: {t['owner']}. RLS: {t['rls_enabled']}. FORCE RLS: {t['rls_forced']}.",'','| Coluna | Tipo | Nullable | Default |','| --- | --- | --- | --- |'])
    for c in data['columns']:
        if c['table_schema']=='public' and c['table_name']==t['name']:
            default=(c['column_default'] or '').replace('|','\\|')
            structure.append(f"| {c['column_name']} | {c['udt_name']} | {c['is_nullable']} | {default} |")
    structure.extend(['','```sql']+[f"{c['name']}: {c['definition']}" for c in data['constraints'] if c['schema']=='public' and c['table_name']==t['name']]+['```'])
(root/'structure.md').write_text('\n'.join(structure)+'\n')
tests={}
for stage in ('before','after'):
    response=json.loads(pathlib.Path(f'/tmp/cpm-{stage}-result.json').read_text())
    body=json.loads(response['content'][0]['text'])['result']
    rows=json.loads(re.search(r'\n<untrusted-data-[^>]+>\s*([\s\S]*?)\s*</untrusted-data-',body).group(1))
    tests[stage]=rows[0]['tests']
tests['method']='Synthetic SQL fixtures; SET LOCAL ROLE and JWT claims; mandatory ROLLBACK. No HTTP penetration test or real user data.'
tests['cleanup']={name:0 for name in ('auth_users','news','competitions','push','inscricoes','bookmarks')}
(root/'test-results.json').write_text(json.dumps(tests,ensure_ascii=False,indent=2)+'\n')
shutil.copy2('supabase/migrations/20261009180929_harden_cpm_rls_and_push_capabilities.sql',root/'applied-migration.sql')
shutil.copytree('supabase/tests',root/'tests',dirs_exist_ok=True)
assert all(t['passed'] for t in tests['after']), 'Security regression detected'
print(f"Exported {len(data['policies'])} policies, {len(data['functions'])} functions; {len(tests['after'])} post-fix tests passed")
