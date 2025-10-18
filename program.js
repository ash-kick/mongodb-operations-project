const connect = require("./db");
const { ObjectId } = require("mongodb");

const runDatabaseQueries = async () => {
     const db = await connect();
     const movies = db.collection("movies");
     const users = db.collection("users");
     const comments = db.collection("comments");

     // insert queries here to test them //

     // ---------- FOR ASSINGMENT ---------- //

     // create 1 - insert new document into users collection
     const createUser = await users.insertOne({ name: "Bobert", email: "bobertlovescats@gmail.com" });
     console.log(createUser);

     //read 1 - Find all movies directed by Christopher Nolan.
     const nolanMovies = await movies.find({ directors: "Christopher Nolan" }).toArray();
     console.log("Nolan Movies:", nolanMovies);

     // read 2 - Find movies that include the genre "Action" and sort (descending) them by year.
     const actionMovies = await movies.find({ genres: "Action" }).sort({ year: -1 }).toArray();
     console.log("Action Movies:", actionMovies);

     // read 3 - Find movies with an IMDb rating greater than 8 and return only the title and IMDB information.
     const goodImdbMovies = await movies
          .find({ "imdb.rating": { $gt: 8 } })
          .project({ title: 1, imdb: 1 })
          .toArray();
     console.log(goodImdbMovies);

     //read 4 - Find movies that starred both "Tom Hanks" and "Tim Allen".
     const tomTimMovies1 = await movies.find({ cast: { $all: ["Tom Hanks", "Tim Allen"] } }).toArray();
     console.log(tomTimMovies1);

     // read 5 - Find movies that starred both and only "Tom Hanks" and "Tim Allen".
     const tomTimMovies2 = await movies.find({ cast: { $all: ["Tom Hanks", "Tim Allen"], $size: 2 } }).toArray();
     console.log(tomTimMovies2);

     // read 6 - Find comedy movies that are directed by Steven Spielberg.
     const spielbergComedyMovies = await movies.find({ directors: "Steven Spielberg", genres: "Comedy" }).toArray();
     console.log("Spielberg Comedy Movies:", spielbergComedyMovies);

     // update 1 - Add a new field "available_on" with the value "Sflix" to "The Matrix".
     const matrixUpdate1 = await movies.updateOne({ title: "The Matrix" }, { $set: { available_on: "Sflix" } });
     console.log(matrixUpdate1);

     // update 2 - Increment the metacritic of "The Matrix" by 1.
     const matrixUpdate2 = await movies.updateOne({ title: "The Matrix" }, { $inc: { metacritic: 1 } });
     console.log(matrixUpdate2);

     // update 3 - Add a new genre "Gen Z" to all movies released in the year 1997.
     const genzUpdate = await movies.updateMany({ year: 1997 }, { $push: { genres: "Gen Z" } });
     console.log(genzUpdate);

     // update 4 - Increase IMDb rating by 1 for all movies with a rating less than 5.
     const ratingUpdate = await movies.updateMany({ "imdb.rating": { $lt: 5 } }, { $inc: { "imdb.rating": 1 } });
     console.log(ratingUpdate);

     // delete 1 - Delete a comment with a specific ID.
     const deleteComment1 = await comments.deleteOne({ _id: new ObjectId("5a9427648b0beebeb6957a21") });
     console.log(deleteComment1);

     // delete 2 - Delete all comments made for "The Matrix".
     const matrix = await movies.find({ title: "The Matrix" }).project({ _id: 1 }).toArray();
     const matrixId = matrix[0]._id;
     const deleteComment2 = await comments.deleteMany({ movie_id: matrixId });
     console.log(deleteComment2, matrixId);

     // delete 3 - Delete all movies that do not have any genres.
     const deleteMovies = await movies.deleteMany({ genres: { $exists: false } });
     console.log(deleteMovies);

     //aggregate 1 - Aggregate movies to count how many were released each year and display from the earliest year to the latest.
     const moviesByYear = await movies.aggregate([{ $group: { _id: "$year", count: { $sum: 1 } } }, { $sort: { _id: 1 } }]).toArray();
     console.log(moviesByYear);

     // aggregate 2 - Calculate the average IMDb rating for movies grouped by director and display from highest to lowest.
     const moviesByDirector = await movies.aggregate([{ $unwind: "$directors" }, { $group: { _id: "$directors", avgRating: { $avg: "$imdb.rating" } } }, { $sort: { _id: -1 } }]).toArray();
     console.log(moviesByDirector);

     process.exit(0);
};

runDatabaseQueries();
