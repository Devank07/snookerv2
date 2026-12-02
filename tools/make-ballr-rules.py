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
# no free tier: inside an organisation nothing can be written unless its plan is active
# (or a Ballr admin is helping). Reading is never blocked, so results and public pages stay up.
ACTIVE = "(root.child('ballr').child('plans').child($org).child('until').val() > now || root.child('ballr').child('admins').child(auth.uid).val() === true)"
def gate(v):
    if isinstance(v, dict):
        return {k: (("(%s) && %s" % (x, ACTIVE)) if k == '.write' and isinstance(x, str) else gate(x)) for k, x in v.items()}
    return v
org = gate(org)
rules = {'rules': {
  '.read': False, '.write': False,
  'ballr': {
   # Ballr's own staff (you): added by hand in the Firebase console
   'admins': {'$uid': {'.read': "auth != null && auth.uid === $uid", '.write': False}},
   # the "Powered by Ballr" line on scoreboards and overlays
   'brand': {'.read': True, '.write': "auth != null && root.child('ballr').child('admins').child(auth.uid).val() === true"},
   # each organisation's plan: written only by Ballr admins (and the payment webhook, which bypasses rules)
   'plans': {'$org': {'.read': True, '.write': "auth != null && root.child('ballr').child('admins').child(auth.uid).val() === true",
                      '.validate': "newData.hasChildren(['plan', 'until']) && newData.child('until').isNumber()"}},
   'orgs': {'$org': {
     '.read': True,
     '.write': "auth != null && auth.token.email != null && $org.matches(/^[a-z0-9][a-z0-9-]{1,39}$/) && (!data.exists() ? newData.child('owner').val() === auth.uid : data.child('owner').val() === auth.uid)",
     '.validate': "newData.hasChildren(['owner', 'name'])"}}},
  'orgs': {'$org': org}}}
(here / 'database.rules.ballr.json').write_text(json.dumps(rules, indent=2) + '\n')
print('wrote database.rules.ballr.json')
