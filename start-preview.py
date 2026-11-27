from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
import argparse
parser=argparse.ArgumentParser()
parser.add_argument('--port',type=int,default=8767)
args=parser.parse_args()
root=Path(__file__).resolve().parent/'dist'
server=ThreadingHTTPServer(('127.0.0.1',args.port),partial(SimpleHTTPRequestHandler,directory=str(root)))
print(f'Version 2: http://127.0.0.1:{args.port}/',flush=True)
try: server.serve_forever()
except KeyboardInterrupt: server.server_close()
