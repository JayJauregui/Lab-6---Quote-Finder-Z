import express from 'express';
import mysql from 'mysql2/promise';

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

//for Express to get values using POST method
app.use(express.urlencoded({extended:true}));

//setting up database connection pool
const pool = mysql.createPool({
    host: "bbj31ma8tye2kagi.cbetxkdyhwsb.us-east-1.rds.amazonaws.com",
    user: "uzh0k81imrngx5d0",
    password: "rx5q791uct6xitvg",
    database: "hqirh8lbvjhj61j4",
    connectionLimit: 10,
    waitForConnections: true
});

//routes
app.get('/', async(req, res) => {
   let authorsSql = `SELECT authorId, firstName, lastName FROM authors`
   const [authorRows] = await pool.query(authorsSql)
//    console.log(authorRows)
   
   let categorySql = `SELECT DISTINCT category FROM quotes`
   const [categoryRows] = await pool.query(categorySql)
//    console.log(categoryRows)

   res.render('home.ejs', {authorRows, categoryRows})
});

app.get('/searchByLikes', async(req, res) => {
    let sql = `SELECT authorId, likes, firstName, lastName, quote 
                FROM authors NATURAL JOIN quotes
                WHERE likes > ${req.query.bottomLikes} AND likes < ${req.query.topLikes}
                ORDER BY likes DESC;`
    const [rows] = await pool.query(sql)
    
    res.render('like-results.ejs', {rows})
})

app.get('/searchByCategory', async(req, res) => {
    let sql = `SELECT authorId, firstName, lastName, quote 
                FROM authors
                NATURAL JOIN quotes 
                WHERE category LIKE '${req.query.categoryName}'`
    const [rows] = await pool.query(sql)
    res.render('results.ejs', {rows})
})

app.get('/searchByAuthor', async(req, res) => {
    let sql = `SELECT authorId, firstName, lastName, quote 
                FROM authors
                NATURAL JOIN quotes 
                WHERE authorId LIKE ${req.query.authorId}`
    const [rows] = await pool.query(sql)

    res.render('results.ejs', {rows})
})

app.get('/searchByKeyword', async(req, res) => {
    
    let keyword = req.query.keyword
  

    let sql = `SELECT authorId, firstName, lastName, quote 
                FROM authors
                NATURAL JOIN quotes 
                WHERE quote LIKE ?`
    let sqlParams = [`%${keyword}%`]
    const [rows] = await pool.query(sql, sqlParams)
   

    res.render('results.ejs', {rows})
})

// Local API to get specific Author information.
app.get('/api/authors/:authorId', async(req, res) => {
   let authorId = req.params.authorId
   let sql = `SELECT * FROM authors WHERE authorId = ?`
    const [rows] = await pool.query(sql, [authorId])
    // console.log(rows)
    res.send(rows)
});

app.listen(3000, ()=>{
    

    console.log("Express server running")
})