"""Build database.rules.ballr.json from database.rules.json.

Every organisation gets the UPBSA.TV rules as they are, under orgs/<org>/, with each
root.child('x') pointed at that organisation's own x. On top of that:
  ballr/orgs/<org>   the register of organisations: anyone signed in may claim a free name, only its owner may change it
  the first staff account of an organisation may be added only by the person who registered it.
Run:  python3 tools/make-ballr-rules.py
"""
import json, re, pathlib
here = pathlib.Path(__file__).resolve().parent.parent
src = json.loads((here / 'database.rules.json').read_text())['rules']

def scope(v):
    if isinstance(v, dict): return {k: scope(x) for k, x in v.items()}
    if isinstance(v, str):
        return re.sub(r"root\.child\('([^']+)'\)", lambda m: "root.child('orgs').child($org).child('%s')" % m.group(1), v)
    return v

org = scope(src)
# the first staff member of an organisation = the person who registered it
first = "!root.child('orgs').child($org).child('admins').exists()"
org['admins']['$uid']['.write'] = org['admins']['$uid']['.write'].replace(first, first + " && root.child('ballr').child('orgs').child($org).child('owner').val() === auth.uid")
rules = {'rules': {
  '.read': False, '.write': False,
  'ballr': {'orgs': {'$org': {
     '.read': True,
     '.write': "auth != null && auth.token.email != null && $org.matches(/^[a-z0-9][a-z0-9-]{1,39}$/) && (!data.exists() ? newData.child('owner').val() === auth.uid : data.child('owner').val() === auth.uid)",
     '.validate': "newData.hasChildren(['owner', 'name'])"}}},
  'orgs': {'$org': org}}}
(here / 'database.rules.ballr.json').write_text(json.dumps(rules, indent=2) + '\n')
print('wrote database.rules.ballr.json')
