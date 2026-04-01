const http = require('http');

const testApi = (path, data) => {
  const postData = JSON.stringify(data);
  const options = {
    hostname: 'localhost',
    port: 3000,
    path: path,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  const req = http.request(options, (res) => {
    let responseBody = '';
    res.on('data', (chunk) => { responseBody += chunk; });
    res.on('end', () => {
      console.log(`--- Test ${path} ---`);
      console.log(`Status Code: ${res.statusCode}`);
      console.log(`Response: ${responseBody}`);
    });
  });

  req.on('error', (e) => { console.error(`Problem with request: ${e.message}`); });
  req.write(postData);
  req.end();
};

// 1. Thử đăng ký
testApi('/register', {
  username: 'phat',
  email: 'phat@test.com',
  password: '123456',
  confirmPassword: '123456'
});

// 2. Thử đăng nhập (sau 2 giây)
setTimeout(() => {
  testApi('/login', {
    username: 'phat',
    password: '123456'
  });
}, 2000);
