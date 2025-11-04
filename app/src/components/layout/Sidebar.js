import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import api from "../../services/api";
import { showError } from "../../utils";
import { FaProjectDiagram, FaExclamationTriangle } from "react-icons/fa";
import { useProjectUpdate } from "../../context/ProjectProvider";

const Sidebar = () => {
  const { updateTrigger } = useProjectUpdate();

  const [projects, setProjects] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredProjects, setFilteredProjects] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const { data: u } = await api.get("/project");
        setProjects(u);
        setFilteredProjects(u);
      } catch (error) {
        showError("Error fetching projects:", error);
      }
    })();
  }, [updateTrigger]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchQuery.trim() === "") {
        setFilteredProjects(projects);
      } else {
        const filtered = projects.filter((project) => project.name.toLowerCase().includes(searchQuery.toLowerCase()));
        setFilteredProjects(filtered);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, projects]);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  return (
    <div className="flex-shrink-0 overflow-y-auto max-w-52">
      <ul className={`h-[calc(100vh-100px)] list-none px-3 z-10 border-r border-[#a0a6b124] space-y-2 translate-x-0 duration-200`}>
        <Section title="Projects">
          <div className="mb-3">
            <input
              type="text"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={handleSearchChange}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#a0a6b124] bg-transparent text-white placeholder-[#676D7C]/50 focus:outline-none focus:border-[#0560FD] focus:ring-1 focus:ring-[#0560FD]"
            />
          </div>

          {filteredProjects.length > 0 ? (
            filteredProjects.map((project) => (
              <Link key={project._id || project.id} to={`/project/${project._id || project.id}`} title={project.name} isOverBudget={project.total_expenses > project.budget_max} />
            ))
          ) : (
            <li className="px-4 py-3 text-sm text-[#676D7C]/50 italic">{searchQuery ? "No projects found" : "No projects available"}</li>
          )}
        </Section>

        <div className="h-10" />
      </ul>
    </div>
  );
};

const Link = ({ title, to, onClick = () => {}, isOverBudget = false }) => {
  return (
    <li>
      <NavLink
        onClick={onClick}
        exact
        style={{ textDecoration: "none" }}
        className="hover:translate-x-1 transition duration-300 ease-in-out px-4 py-3 w-full h-11 flex gap-3 items-center rounded-xl text-white text-base hover:text-white/80"
        to={to}
        activeClassName="bg-white/10 !text-[#FFFFFF] !fill-[#FFFFFF]">
        <FaProjectDiagram />
        <span className="truncate flex-1">{title}</span>
        {isOverBudget && <FaExclamationTriangle className="text-red-500 flex-shrink-0 animate-pulse" title="Budget exceeded!" />}
      </NavLink>
    </li>
  );
};

const Section = ({ children, title }) => {
  const [open, setOpen] = useState(true);

  return (
    <div>
      <h1
        className="flex gap-1 items-center uppercase text-[10px] text-white tracking-wide font-semibold mt-4 cursor-pointer hover:underline mb-2"
        onClick={() => setOpen((o) => !o)}>
        {title}
      </h1>

      {open && children}
    </div>
  );
};

export default Sidebar;
