import { Input, type InputProps } from "./Input";
import { Search } from "lucide-react";
export function SearchInput(props: Omit<InputProps, "type">) {
  return <Input leadingIcon={<Search />} {...props} type="search" />;
}
