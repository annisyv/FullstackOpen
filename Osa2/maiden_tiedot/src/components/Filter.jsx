const Filter = ({ query, handleQuery }) => (
  <div>
    find countries <input value={query} onChange={handleQuery} />
  </div>
);

export default Filter;