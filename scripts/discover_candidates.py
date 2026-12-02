"""Discover candidate article links from a public encyclopedia index.

This script intentionally does NOT declare entries solved or open. It produces a JSON
review queue with source metadata for human editorial review.
"""
import json, time, urllib.parse, urllib.request
from datetime import datetime, timezone

API = 'https://en.wikipedia.org/w/api.php'
LIST_PAGES = [
    'Lists of unsolved problems',
    'List of unsolved problems in mathematics',
    'List of unsolved problems in physics',
    'List of unsolved problems in computer science',
    'List of unsolved problems in biology',
    'List of unsolved problems in chemistry',
    'List of unsolved problems in economics',
]
USER_AGENT = 'OpenProblemsResearchCatalogue/0.2 (educational research project)'


def api(params):
    params.update({'format': 'json', 'formatversion': 2})
    url = API + '?' + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    with urllib.request.urlopen(req, timeout=30) as response:
        return json.load(response)


def page_links(title):
    data = api({'action': 'parse', 'page': title, 'prop': 'links|revid'})
    parsed = data.get('parse', {})
    links = parsed.get('links', [])
    return parsed.get('revid'), [x for x in links if x.get('ns') == 0 and x.get('exists')]


def main():
    candidates = {}
    for list_title in LIST_PAGES:
        try:
            revision, links = page_links(list_title)
            for link in links:
                title = link.get('title') or link.get('*')
                if not title:
                    continue
                candidates.setdefault(title, {
                    'title': title,
                    'candidateLists': [],
                    'sourceUrl': 'https://en.wikipedia.org/wiki/' + urllib.parse.quote(title.replace(' ', '_')),
                    'reviewStatus': 'PENDING_REVIEW',
                })
                candidates[title]['candidateLists'].append({'title': list_title, 'revisionId': revision})
            print(f'{list_title}: {len(links)} linked article candidates')
        except Exception as exc:
            print(f'WARNING: could not process {list_title}: {exc}')
        time.sleep(0.5)
    output = {
        'generatedAt': datetime.now(timezone.utc).isoformat(),
        'source': 'Public encyclopedia index via MediaWiki Action API',
        'count': len(candidates),
        'notice': 'Candidates only. Human review required; this file makes no claim that any problem is currently unsolved.',
        'candidates': list(candidates.values()),
    }
    with open('candidate-index.json', 'w', encoding='utf-8') as f:
        json.dump(output, f, ensure_ascii=False, indent=2)
    print(f'Wrote {len(candidates)} candidates to candidate-index.json')


if __name__ == '__main__':
    main()
