"""Refresh Yingwei Mao's public Scholar record. Requires Python 3 and lxml."""
from pathlib import Path
from datetime import datetime, timezone
import json,sys,subprocess,re
from lxml import html
from urllib.parse import parse_qs, urlsplit

PROFILE='RPRd0S4AAAAJ'
URL='https://scholar.google.com/citations?user='+PROFILE+'&hl=en'

def clean(v): return ' '.join(v.split())
def require(ok):
 if not ok: raise ValueError('Incomplete or unexpected response. Kept the last verified snapshot.')
def profile(previous=None):
 # Scholar sometimes returns its all-time counters but only part of the article list.
 verified={}
 try:
  current=read_pages(verified)
  if previous: require(current['count']>=previous['count']*.8)
  return current
 except (IndexError, KeyError, ValueError, subprocess.CalledProcessError):
  if not verified or not previous or previous.get('profile')!=PROFILE: raise
  if not 0<verified['h']<=previous['count']: raise
  print('Metrics verified. Retained the previous complete publication list.')
  return dict(previous,**verified,papersChecked=previous.get('papersChecked',previous['checked']))

def read_pages(verified):
 papers=[]
 seen=set()
 for start in range(0,5000,100):
  data=subprocess.check_output(['curl','--max-time','40','-fsS',URL+'&cstart='+str(start)+'&pagesize=100'])
  doc=html.fromstring(data)
  require(clean(doc.get_element_by_id('gsc_prf_in').text_content())=='Yingwei Mao')
  rows=doc.xpath('//*[@id="gsc_rsb_st"]//tr[td]')
  stats={}
  for row in rows:
   key=clean(row[0].text_content()).lower()
   if key not in ('citations','h-index'):continue
   value=clean(row[1].text_content())
   require(re.fullmatch(r'(?:[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+)',value))
   stats[key]=int(value.replace(',',''))
  if not start: first=stats
  require(stats==first and stats['citations']>0 and 0<stats['h-index']<=stats['citations'])
  batch=doc.xpath('//tr[@class="gsc_a_tr"]')
  if not start and batch:
   # Cross-check the owner on the first linked work before accepting any metrics.
   href=batch[0].xpath('td/a[@class="gsc_a_at"]')[0].get('href')
   require(parse_qs(urlsplit(href).query)['user']==[PROFILE])
   verified.update(citations=stats['citations'],h=stats['h-index'],checked=datetime.now(timezone.utc).isoformat(timespec='seconds'))
  require(0<len(batch)<=100)
  for row in batch:
   anchor=row.xpath('td/a[@class="gsc_a_at"]')[0]
   uid=parse_qs(urlsplit(anchor.get('href')).query)['citation_for_view'][0]
   require(uid.startswith(PROFILE+':') and uid not in seen)
   seen.add(uid)
   title=clean(anchor.text_content())
   require(bool(title))
   info=[clean(t.text_content()) for t in row.xpath('td/div[@class="gs_gray"]')]
   year=clean(row[2].text_content())
   cited=clean(row[1].text_content()).replace('*','').replace(',','')
   papers.append(dict(id=uid,title=title,authors=info[0] if info else '',journal=re.sub(r', \d{4}$','',info[1]) if len(info)>1 else '',year=year,cited=int(cited or 0)))
  more=doc.get_element_by_id('gsc_bpf_more')
  if 'disabled' in more.attrib:break
  require(len(batch)==100)
 else:raise ValueError('Pagination incomplete')
 require(len(papers)>=stats['h-index'])
 return dict(profile=PROFILE,citations=first['citations'],h=first['h-index'],count=len(papers),checked=datetime.now(timezone.utc).isoformat(timespec='seconds'),papers=papers)
if __name__=='__main__':
 previous=None
 dest=Path(__file__).resolve().parent/'scholar.js'
 if dest.exists():
  previous=json.loads(dest.read_text().split('=',1)[1].strip().rstrip(';'))
 latest=profile(previous)
 dest.write_text('window.SCHOLAR='+json.dumps(latest,ensure_ascii=False,separators=(',',':'))+';\n', encoding='utf-8')
