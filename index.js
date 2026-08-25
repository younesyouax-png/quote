require("dotenv").config();

const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const express = require("express");
const mongoose = require("mongoose");

const app = express();


app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");
app.use(express.static("public"));





const user_schema = new mongoose.Schema({
    username: String,
    email: String,
    password: String
});

const User = mongoose.model("user", user_schema);




const quote_schema = new mongoose.Schema({
    author: String,
    date: {
        type: Date,
        default: Date.now
    },
    quote: String
});

const Quote = mongoose.model("quote", quote_schema);




mongoose.connect(process.env.DB)
    .then(() => {
        console.log("MongoDB connected");
    })
    .catch((err) => {
        console.log("MongoDB connection error:", err);
    });




app.get("/", (req, res) => {
    res.render("landing");
});




app.get("/register", (req, res) => {
    res.render("register");
});




app.post("/register", async (req, res) => {

    try {

        const { username, email, password } = req.body;

        const user = new User({
            username,
            email,
            password
        });

        await user.save();

        console.log("User saved successfully");

        res.redirect("/login");

    } catch (err) {

        console.log("Error saving user:", err);

        res.status(500).send("Error saving user");

    }

});




app.get("/login", (req, res) => {
    res.render("login", { error: false });
});




app.post("/login", async (req, res) => {

    try {

        const { username, password } = req.body;

        const user = await User.findOne({
            username,
            password
        });

        if (user) {

            
            res.redirect("/main");

        } else {

            res.render("login", {
                error: true
            });

        }

    } catch (err) {

        console.log("Login error:", err);

        res.status(500).send("Login error");

    }

});




app.get("/main", async (req, res) => {

    try {

        const all_quote = await Quote.find();

        console.log("All quotes:", all_quote);

        res.render("main", {
            all_quote
        });

    } catch (err) {

        console.log("Error getting quotes:", err);

        res.status(500).send("Error getting quotes");

    }

});




app.get("/create", (req, res) => {
    res.render("create");
});




app.post("/create", async (req, res) => {

    try {

        const { author, quote } = req.body;

        const my_quote = new Quote({
            author,
            quote
        });

        await my_quote.save();

        console.log("Quote saved successfully:");
        console.log(my_quote);

        
        res.redirect("/main");

    } catch (err) {

        console.log("Error saving quote:", err);

        res.status(500).send("Error saving quote");

    }

});




app.listen(process.env.PORT, () => {

    console.log(
        `Server is running on http://localhost:${process.env.PORT}`
    );

});