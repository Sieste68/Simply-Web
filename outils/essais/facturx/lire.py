"""Résumé d'un rapport SVRL (schematron) : règles déclenchées, puis chaque erreur (failed-assert).

Sans ligne « !! », le XML respecte les règles."""
import sys,re
import xml.etree.ElementTree as E
n='{http://purl.oclc.org/dsdl/svrl}'
r=E.parse(sys.argv[1]).getroot()
print('   regles declenchees:',len(r.findall(n+'fired-rule')))
for a in list(r.iter(n+'failed-assert'))+list(r.iter(n+'successful-report')):
    print('   !!',a.get('id'),a.get('flag') or a.get('role'),re.sub(r'\s+',' ',''.join(a.itertext()))[:260])
