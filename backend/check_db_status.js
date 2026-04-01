const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, '../shop.db');
console.log('Checking DB at:', dbPath);

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) return console.error('Connection error:', err.message);
  
  db.serialize(() => {
    // Check tables
    db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, tables) => {
      console.log('Tables found:', tables.map(t => t.name).join(', '));
      
      // Check products
      db.get("SELECT COUNT(*) as count FROM products", (err, row) => {
        console.log('Total products:', row ? row.count : 'Error/Table not found');
        
        // Check users
        db.all("SELECT username FROM users", (err, users) => {
          console.log('Usernames in DB:', users ? users.map(u => u.username).join(', ') : 'None');
          db.close();
        });
      });
    });
  });
});
