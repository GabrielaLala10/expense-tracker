import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { BrowserRouter as Router, Redirect, Route, Switch, useHistory } from "react-router-dom";
import Loader from "./core/loaders/Loader";
import { setUser } from "./redux/auth/actions";
import Auth from "./scenes/auth";
import Project from "./scenes/project";
import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/header/Header";

import api from "./services/api";

import "./index.css";
import Home from "./scenes/home";
import { ProjectProvider } from "./context/ProjectProvider";

const AppContent = () => {
  const history = useHistory();
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();
  const user = useSelector((state) => state.Auth.user);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await api.get("/user/signin_token");

        if (!res.user) {
          setLoading(false);
          history.push("/auth/signin");
          return;
        }
        if (res.token) api.setToken(res.token);
        dispatch(setUser(res.user));
        setLoading(false);
      } catch (err) {
        setLoading(false);
      }
    }
    fetchData();
  }, [dispatch, history]);

  if (loading) return <Loader />;

  return (
    <div className="flex h-screen flex-col bg-gradient-to-br from-blue-900 to-black">
      {user && <Header />}
      <div className="flex flex-grow overflow-hidden">
        {user && <Sidebar />}
        <div className="flex-1 flex flex-col">
          <main className="flex-1 overflow-y-scroll">
            <Switch>
              <Route path="/auth" component={Auth} />
              <RestrictedRoute path="/project" component={Project} />
              <RestrictedRoute path="/" component={Home} />
            </Switch>
          </main>
        </div>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <ProjectProvider>
        <AppContent />
      </ProjectProvider>
    </Router>
  );
};

const RestrictedRoute = ({ component: Component, ...rest }) => {
  const user = useSelector((state) => state.Auth.user);
  return <Route {...rest} render={(props) => (user ? <Component {...props} /> : <Redirect to={{ pathname: "/auth" }} />)} />;
};

export default App;
