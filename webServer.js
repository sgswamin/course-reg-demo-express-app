// constructing a Web server on a local host

// declare couple of variables
var httpVar, serverVar;

// include the "http" module
httpVar = require("http");

// Create the server using http's "createServer" method. 
// The callback function passed as parameter is called on every request made to the server.
// The "requestVar" holds all request object's parameters.
// The "responseVar" allows you to send a "response" object to the client.
serverVar = httpVar.createServer( function(requestVar, responseVar) {

	// Write headers to the response object:
	// First parameter, 200, is HTTP status code (it means success)
	// Second parameter holds header fields in an object
	// We are sending plain text, so Content-Type should be 'text/plain'
	responseVar.writeHead(200, {"Content-Type": "text/plain"} );

	// We can send data to the client by using the response.write() method
	responseVar.write("Hello Node Web Server!!!");

	// Stop/end the response stream
	responseVar.end();

});

// listen for requests on http port 8080
serverVar.listen(8080);

console.log("\nThe Web server is alive!!!\n"  + 
	"It's listening on http://127.0.0.1:8080 or http://localhost:8080");