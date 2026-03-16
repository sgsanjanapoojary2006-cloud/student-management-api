const http = require("http");
const url = require("url");

let students = []; // in-memory storage

// email validation
function isValidEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

// create server
const server = http.createServer((req, res) => {

    const parsedUrl = url.parse(req.url, true);
    const path = parsedUrl.pathname;
    const method = req.method;

    res.setHeader("Content-Type", "application/json");

    // GET all students
    if (method === "GET" && path === "/students") {
        res.writeHead(200);
        res.end(JSON.stringify(students));
    }

    // GET single student
    else if (method === "GET" && path.startsWith("/students/")) {

        const id = path.split("/")[2];
        const student = students.find(s => s.id === id);

        if (!student) {
            res.writeHead(404);
            return res.end(JSON.stringify({
                success: false,
                message: "Student not found"
            }));
        }

        res.writeHead(200);
        res.end(JSON.stringify(student));
    }

    // POST create student
    else if (method === "POST" && path === "/students") {

        let body = "";

        req.on("data", chunk => {
            body += chunk.toString();
        });

        req.on("end", () => {

            const data = JSON.parse(body);

            if (!data.name || !data.email || !data.course || !data.year) {
                res.writeHead(400);
                return res.end(JSON.stringify({
                    success: false,
                    message: "All fields required"
                }));
            }

            if (!isValidEmail(data.email)) {
                res.writeHead(400);
                return res.end(JSON.stringify({
                    success: false,
                    message: "Invalid email format"
                }));
            }

            if (data.year < 1 || data.year > 4) {
                res.writeHead(400);
                return res.end(JSON.stringify({
                    success: false,
                    message: "Year must be between 1 and 4"
                }));
            }

            const student = {
                id: Date.now().toString(),
                name: data.name,
                email: data.email,
                course: data.course,
                year: data.year
            };

            students.push(student);

            res.writeHead(201);
            res.end(JSON.stringify({
                success: true,
                student
            }));
        });
    }

    // PUT update student
    else if (method === "PUT" && path.startsWith("/students/")) {

        const id = path.split("/")[2];
        let body = "";

        req.on("data", chunk => {
            body += chunk.toString();
        });

        req.on("end", () => {

            const data = JSON.parse(body);
            const student = students.find(s => s.id === id);

            if (!student) {
                res.writeHead(404);
                return res.end(JSON.stringify({
                    success: false,
                    message: "Student not found"
                }));
            }

            student.name = data.name;
            student.email = data.email;
            student.course = data.course;
            student.year = data.year;

            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                message: "Student updated",
                student
            }));
        });
    }

    // DELETE student
    else if (method === "DELETE" && path.startsWith("/students/")) {

        const id = path.split("/")[2];
        const index = students.findIndex(s => s.id === id);

        if (index === -1) {
            res.writeHead(404);
            return res.end(JSON.stringify({
                success: false,
                message: "Student not found"
            }));
        }

        students.splice(index, 1);

        res.writeHead(200);
        res.end(JSON.stringify({
            success: true,
            message: "Student deleted"
        }));
    }

    // invalid route
    else {
        res.writeHead(404);
        res.end(JSON.stringify({
            success: false,
            message: "Route not found"
        }));
    }

});

server.listen(3000, () => {
    console.log("Server running on port 3000");
});