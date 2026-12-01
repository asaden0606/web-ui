import type { Component } from "vue";
import type { NavMenuSupport } from "./NavMenuSupport";

export interface NavMenu {
  icon?: Component | string;
  xRevIcon?: boolean;
  link?: string;
  action?: string;
  title?: string;
  order?: number;
  selected?: boolean;
  support: Array<NavMenuSupport>;
}
