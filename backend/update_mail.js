const pool = require('./db');
pool.query("UPDATE Users SET Email = 'prathmeshpandao1994@gmail.com' WHERE UserID = 9")
  .then(() => { console.log('Successfully updated customer email to prathmeshpandao1994@gmail.com'); process.exit(0); })
  .catch(err => { console.error(err); process.exit(1); });
