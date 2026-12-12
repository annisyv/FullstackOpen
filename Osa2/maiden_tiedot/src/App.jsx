import { useState, useEffect } from "react";
import countryService from "./services/Countries"
import CountryInfo from "./components/CountryInfo";
import Filter from "./components/Filter";
import CountryList from "./components/CountryList";

const App = () => {
  const [countries, setCountries] = useState([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    countryService.getAll().then(setCountries);
  }, []);

  const handleQuery = (event) => setQuery(event.target.value);

  const countriesToShow = countries.filter((country) =>
    country.name.common.toLowerCase().includes(query.toLowerCase())
  );

  const getContent = () => {
    if (query === "") return null;

    if (countriesToShow.length > 10) {
      return <p>Too many matches, specify another filter</p>;
    }
    if (countriesToShow.length > 1) {
      return <CountryList countries={countriesToShow} showCountry={setQuery} />;
    }
    if (countriesToShow.length === 1) {
      return <CountryInfo country={countriesToShow[0]} />;
    }
    return <p>No matches</p>;
  };

  return (
    <div className="app">
      <Filter query={query} handleQuery={handleQuery} />
      {getContent()}
    </div>
  );
};

export default App;