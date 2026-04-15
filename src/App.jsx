import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("All countries");
  const [startAge, setStartAge] = useState("");
  const [endAge, setEndAge] = useState("");

  const [sortField, setSortField] = useState(null);
  const [sortOrder, setSortOrder] = useState("desc");

  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [total, setTotal] = useState(0);

  const [filteredUsers, setFilteredUsers] = useState([]);

  useEffect(() => {
    setLoading(true);
    fetch(
      `https://kep.uz/api/users?page=${page}&page_size=${perPage}&search=${search}&ordering=${
        sortField ? (sortOrder === "asc" ? sortField : "-" + sortField) : ""
      }`,
    )
      .then((res) => res.json())
      .then((result) => {
        if (result && result.data) {
          setUsers(result.data);
          setFilteredUsers(result.data);
          setTotal(result.total);
        }
        setLoading(false);
      });
  }, [page, perPage, search, sortField, sortOrder]);

  const handleFilter = () => {
    let tempUsers = users.filter((user) => {
      const matchesCountry =
        country === "All countries" || user.country === country;
      const age = user.age || 0;
      const matchesStartAge = startAge === "" || age >= parseInt(startAge);
      const matchesEndAge = endAge === "" || age <= parseInt(endAge);
      return matchesCountry && matchesStartAge && matchesEndAge;
    });
    setFilteredUsers(tempUsers);
  };

  const handleSort = (field) => {
    let order = sortOrder === "asc" ? "desc" : "asc";
    setSortField(field);
    setSortOrder(order);
  };

  if (loading) return <div className="loader">Yuklanmoqda...</div>;

  return (
    <div className="table-container">
      <h2>User List</h2>

      <div className="filter-bar">
        <input
          type="text"
          placeholder="search username or name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="filter-group-right">
          <select value={country} onChange={(e) => setCountry(e.target.value)}>
            <option value="All countries">All countries</option>
            <option value="uz">Uzbekistan</option>
          </select>

          <input
            type="number"
            placeholder="start age"
            value={startAge}
            onChange={(e) => setStartAge(e.target.value)}
          />
          <input
            type="number"
            placeholder="end age"
            value={endAge}
            onChange={(e) => setEndAge(e.target.value)}
          />

          <button onClick={handleFilter} className="Filter">
            Filter
          </button>
        </div>
      </div>

      <div className="responsive-table">
        <table>
          <thead>
            <tr>
              <th>Foydalanuvchi</th>
              <th>Nomi</th>
              <th>Davlat</th>
              <th>Yosh</th>
              <th>
                Ko'nikmalar{" "}
                <button
                  onClick={() => handleSort("skillsRating")}
                  className="Handlsort"
                >
                  ▲▼
                </button>
              </th>
              <th>Faollik</th>
              <th>Kontestlar</th>
              <th>Bellashuvlar</th>
              <th>Streak</th>
              <th>
                Kepcoin{" "}
                <button
                  onClick={() => handleSort("kepcoin")}
                  className="Handlsort"
                >
                  ▲▼
                </button>
              </th>
              <th>Oxirgi kirish</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.id}>
                <td className="user-cell">
                  <img src={user.avatar} alt="avatar" />
                  <div>
                    <span className="username">{user.username}</span>
                    <small>
                      {user.firstName} {user.lastName}
                    </small>
                  </div>
                </td>
                <td>
                  {user.firstName} {user.lastName}
                </td>
                <td>{user.country === "uz" ? "🇺🇿" : "🌏"}</td>
                <td>{user.age || "-"}</td>
                <td>
                  <span className="badge-blue">{user.skillsRating}</span>
                </td>
                <td>
                  <span className="badge-orange">{user.activityRating}</span>
                </td>
                <td>🏆</td>
                <td>⚔️</td>
                <td>🔥 {user.streak || 0}</td>
                <td>💰 {user.kepcoin}</td>
                <td className="last-seen">{user.lastSeen}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="cards">
        {filteredUsers.map((user) => (
          <div className="card" key={user.id}>
            <div className="card-header">
              <img src={user.avatar} alt="avatar" />
              <div className="card-user-info">
                <span className="username">{user.username}</span>
                <small>
                  {user.firstName} {user.lastName}
                </small>
              </div>
            </div>
            <div className="card-body">
              <div className="card-row">
                <span>Reyting:</span>
                <span className="badge-blue">{user.skillsRating || 0}</span>
              </div>
              <div className="card-row">
                <span>Kepcoin:</span>
                <span className="kepcoin-text">💰 {user.kepcoin || 0}</span>
              </div>
              <div className="card-row">
                <span>Oxirgi kirish:</span>
                <span className="last-seen-text">{user.lastSeen}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination: Showing chapda, Raqamlar o'rtada, Select o'ngda */}
      <div className="pagination">
        <span className="showing-text">
          Showing {(page - 1) * perPage + 1}–{Math.min(page * perPage, total)}{" "}
          of {total}
        </span>

        <div className="pagination-controls">
          <button
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            className="nav-btn"
          >
            Prev
          </button>

          {(() => {
            const totalPages = Math.ceil(total / perPage);
            const pages = [];
            const range = 1;
            for (let i = 1; i <= totalPages; i++) {
              if (
                i === 1 ||
                i === totalPages ||
                (i >= page - range && i <= page + range)
              ) {
                pages.push(
                  <button
                    key={i}
                    onClick={() => setPage(i)}
                    className={page === i ? "active-page" : ""}
                  >
                    {i}
                  </button>,
                );
              } else if (i === page - range - 1 || i === page + range + 1) {
                pages.push(
                  <span key={i} className="dots">
                    ...
                  </span>,
                );
              }
            }
            return pages;
          })()}

          <button
            disabled={page * perPage >= total}
            onClick={() => setPage(page + 1)}
            className="nav-btn"
          >
            Next
          </button>
        </div>

        <select
          value={perPage}
          onChange={(e) => setPerPage(Number(e.target.value))}
          className="opti"
        >
          <option value={10}>10</option>
          <option value={20}>20</option>
          <option value={50}>50</option>
        </select>
      </div>
    </div>
  );
}

export default App;
