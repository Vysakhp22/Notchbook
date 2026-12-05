import type { Metadata } from "next";
import { ItemForm } from "@/components/app/item-form";

export const metadata: Metadata = { title: "Add item" };

export default function AddItemPage() {
  return <ItemForm />;
}
