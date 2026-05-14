from waitress import serve
from app import app
import logging

if __name__ == '__main__':
    logging.basicConfig(level=logging.INFO, format='%(asctime)s %(message)s')
    logger = logging.getLogger('waitress')
    logger.setLevel(logging.INFO)
    
    print("🚀 Starting Waitress production server on port 5000 with 4 threads...")
    serve(app, host='127.0.0.1', port=5000, threads=4)
