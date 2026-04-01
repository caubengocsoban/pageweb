const https = require('https');

function fetchYameProducts(limit = 50) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'yame.vn',
      path: '/products.json',
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          if (response.products && Array.isArray(response.products)) {
            const transformedProducts = response.products.slice(0, limit).map((product) => ({
              name: product.title,
              price: product.variants && product.variants[0] ? product.variants[0].price : 0,
              image: product.images && product.images[0] ? product.images[0].src : './image/placeholder.jpg'
            }));
            resolve(transformedProducts);
          } else {
            reject(new Error('Invalid API response structure'));
          }
        } catch (error) { reject(error); }
      });
    });

    req.on('error', (error) => { reject(error); });
    req.setTimeout(10000, () => { req.destroy(); reject(new Error('Request timeout')); });
    req.end();
  });
}

module.exports = { fetchYameProducts };
