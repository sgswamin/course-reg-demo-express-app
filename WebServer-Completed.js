// Node.js WebServer for the Course Registration App

// import the Express server and other modules/libraries:
const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const path = require('path');

// create an instance of an Express application, 
//    which is traditionally assigned to the variable named "app".
// The app object becomes the central point for defining routes, 
//    handling requests, configuring middleware, and so on
const app = express();

// setup MySQL connection parameters:
const db = mysql.createConnection( {
    host:     'localhost',          // databsae host server
    user:     'root',               // database user account
    password: '',                   // no passwords
    database: 'course_reg'          // MySQL database name
  } );
  
// connect to MySQL database server:
db.connect( function(err) {
    if (err) 
        throw err;
    console.log('Successfuly connected to MySQL database!');
  } );

// ====================  Middleware  =====================
// by adding bodyParser, we ensure our server handles incoming requests 
// through the Express middleware. So, parsing the body of incoming requests 
// is part of the procedure that our middleware takes on when handling incoming
// requests.
// Simply stated, the code says "whenever a client submits a request with HTML
// form data (e.g., via POST), Express will parse it into a JavaScript object
// and make it available in 'req.body', [thanks to 'extended: true' which
// allows full object/array parsing from form fields].
app.use(bodyParser.urlencoded({ extended: true }));


// "__dirname" is a Node.js global variable, providing the absolute path of the
// current directory (where this script is running). 
// "path.join(__dirname, 'public')" builds the full path to the public folder,
// regardless of OS (Windows, macOS, Linux). As a result, we would get
// something like: /Users/k/project/public
// "express.static(...)" is a built-in Express middleware that serves static
// files such as HTML, CSS, JavaScript, images, etc. It maps URLs directly
// to files on the server’s filesystem.
// This entire line says serve any files in the public folder directly to the
// browser as static files/assets. So, 
//   '.../public/index.html' would be available at '/index.html' or
//   '.../public/css/app.css' would be available at '/css/app.css'
app.use(express.static(path.join(__dirname, 'public')));

app.set('view engine', 'ejs');

// ==============  Routes  =================
// Create a route/process, using 'app.get()' method, for 'getting' (i.e. displaying) 
// the home/index.ejs page
app.get('/', function(req, res) {
  console.log("Serving the INDEX.ejs file by the Webserver...");
  res.render('index.ejs');

});


// Create a route/process, using 'app.get()' method, for 'getting' (i.e. displaying) 
// the registration page (home/register.ejs)
app.get('/register', function(req, res) {

  // fetching available courses and displaying them:
  db.query('SELECT * FROM courses', function(err, resultSet) {
    if (err) 
      throw err;

    console.log("The 'allcourses' from db (contained in 'resultSet'): ", resultSet);
    console.log("Serving the REGISTER.ejs file by the Webserver...");
    
    res.render('register', { allcourses: resultSet } );
  });

});



// Create a route/process, using 'app.post()' method (via the POST method of the form element 
// on the index.ejs file), to handle course registration and then save the student information 
// to the database:
app.post('/register', function(req, res) {

  console.log("The req.body: ", req.body);

  // The req.body property is used to access the data sent by the client in POST requests
  // The local variable names (on the left-hand side) match the 'name' attribute of
  //     the 'input' elements of the 'form' element on the 'register.ejs' file.
  const the_student_name = req.body.the_student_name;
  const the_student_email = req.body.the_student_email;
  const the_course_id = req.body.the_course_id;




  // First, insert student info into the 'students' table of the database
  db.query(
    'INSERT INTO students (name, email, pwd) VALUES (?, ?, ?)',
    [the_student_name, the_student_email, 'defaultPassword'], // You should encrypt the password
    function(err, studentResult) {
      if (err) 
        throw err;
      
      console.log(studentResult);

      // The id value of the inserted record is saved in the 'studentResult.insertId'
      const studentId = studentResult.insertId;

      // Now, insert registration info into the registrations table
      db.query(
        'INSERT INTO registrations (student_id, course_id) VALUES (?, ?)',
        [studentId, the_course_id],
        function(err) {
          if (err) 
            throw err;

          db.query('SELECT * FROM courses WHERE courseid = ?', 
            [the_course_id],
            function(err, registeredCourseResultSet) {
              if (err) 
                throw err;

              // Note: the 'registeredCourseResultSet' is an array structure!
              console.log("The 'registeredCourseResultSet'): ", registeredCourseResultSet);
              console.log("The 'registeredCourseResultSet[0].Number'): ", 
                                registeredCourseResultSet[0].Number);
              console.log("The 'registeredCourseResultSet[0].Name'): ", 
                                registeredCourseResultSet[0].Name);
              console.log("The 'registeredCourseResultSet[0].Desc.'): ", 
                                registeredCourseResultSet[0].Description);
    
              console.log("Serving the SUCCESS.ejs file by the Webserver...");
              //res.render('success');
              res.render('success', { studentName: the_student_name,
                                      regdCourseID: the_course_id,
                                      regdCourseNumber: registeredCourseResultSet[0].Number,
                                      regdCourseName: registeredCourseResultSet[0].Name,
                                      regdCourseDesc: registeredCourseResultSet[0].Description } );

            }   // end of temporary function associated w/ db.query() for "Select From courses ..."

          );  // end of db.query() for "Select From courses ..." 

        }   // end of temporary function associated w/ db.query() for "Insert into registrations ..."  

      );  // end of db.query() for "Insert into registrations ..."  

    }   // end of temporary function associated w/ db.query() for "Insert into students ..."

  );  // end of db.query() for "Insert into students ... "

} );  // end of the 'app.post()'



// setup the port on which the webserver listens for requests
const port = 3000;
  
// Start the server
app.listen(port, function(err) {
    if (err) 
      console.log(err);
    
    console.log('\nThe Web Server is alive!\n It is running/listening on http://127.0.0.1:' + port + ' or http://localhost:' + port);
  } );
  