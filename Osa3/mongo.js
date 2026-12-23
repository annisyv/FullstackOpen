const mongoose = require("mongoose");

if (process.argv.length !== 3 && process.argv.length !== 5) {
  console.log("usage: node mongo.js <password> [name number]");
  process.exit(1);
}

const [, , password, name, number] = process.argv;

const url = `mongodb+srv://annisyvakuru_db_user:${encodeURIComponent(
  password
)}@cluster0.muxnsc8.mongodb.net/phonebook?retryWrites=true&w=majority`;

mongoose.set("strictQuery", false);

const personSchema = new mongoose.Schema({
  name: String,
  number: String,
});

const Person = mongoose.model("Person", personSchema);

const main = async () => {
  await mongoose.connect(url, { family: 4 });

  if (name) {
    await new Person({ name, number }).save();
    console.log(`added ${name} number ${number} to phonebook`);
  } else {
    const persons = await Person.find({});
    console.log("phonebook:");
    persons.forEach((p) => console.log(`${p.name} ${p.number}`));
  }
};

main()
  .catch((error) => console.log(error.message))
  .finally(() => mongoose.connection.close());
