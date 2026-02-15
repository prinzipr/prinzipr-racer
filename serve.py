#!/usr/bin/env python3
"""Dev server with no caching — serves site/ directory on port 8090"""
import http.server
import os

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'site'))

class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    # Add MIME types for audio files
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        '.m4a': 'audio/mp4',
        '.mp3': 'audio/mpeg',
        '.wav': 'audio/wav',
        '.ogg': 'audio/ogg',
    }

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

print("Serving site/ on http://localhost:8090 (no-cache)")
http.server.HTTPServer(('', 8090), NoCacheHandler).serve_forever()
