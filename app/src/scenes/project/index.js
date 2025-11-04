import React from "react";
import { Route, Switch } from "react-router-dom";

import ProjectView from "./view";

export default () => {
  return (
    <Switch>
      <Route path="/project/:id" component={ProjectView} />
    </Switch>
  );
};
