import { Input, type InputProps } from "./Input";

export function DatePicker(props: Omit<InputProps, "type">) {
  return <Input {...props} type="date" />;
}
