const Filter = ({ query, handleQuery }) => (
  <div>
    filter shown with <input value={query} onChange={handleQuery} />
  </div>
);

export default Filter;
