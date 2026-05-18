import { useState } from "react";
import { createRequest, submitRequest } from "../domain/workflow";
import { mutate } from "../domain/store";
import type { ItemType, Urgency, User } from "../domain/types";

interface Props {
  currentUser: User;
  onCreated: (requestId: string) => void;
}

const ITEM_TYPES: ItemType[] = [
  "Laptop",
  "Monitor",
  "Software Access",
  "Office Supplies",
  "Phone",
];

const URGENCIES: Urgency[] = ["Low", "Medium", "High"];

export const CreateRequestForm = ({ currentUser, onCreated }: Props) => {
  const [itemType, setItemType] = useState<ItemType>("Laptop");
  const [description, setDescription] = useState("");
  const [urgency, setUrgency] = useState<Urgency>("Medium");
  const [estimatedCost, setEstimatedCost] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let createdId = "";
    mutate((draft) => {
      const req = createRequest(draft, {
        requesterId: currentUser.id,
        itemType,
        description,
        urgency,
        estimatedCost,
      });
      submitRequest(draft, req.id, currentUser);
      createdId = req.id;
    });
    setDescription("");
    setEstimatedCost(0);
    onCreated(createdId);
  };

  return (
    <form
      onSubmit={handleSubmit}
      data-testid="create-request-form"
      style={{ display: "grid", gap: 8, maxWidth: 420 }}
    >
      <h3 style={{ margin: 0 }}>New request</h3>
      <label>
        Item type
        <select
          value={itemType}
          onChange={(e) => setItemType(e.target.value as ItemType)}
          data-testid="field-item-type"
        >
          {ITEM_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </label>
      <label>
        Description
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          data-testid="field-description"
        />
      </label>
      <label>
        Urgency
        <select
          value={urgency}
          onChange={(e) => setUrgency(e.target.value as Urgency)}
          data-testid="field-urgency"
        >
          {URGENCIES.map((u) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
        </select>
      </label>
      <label>
        Estimated cost (USD)
        <input
          type="number"
          min={0}
          value={estimatedCost}
          onChange={(e) => setEstimatedCost(Number(e.target.value))}
          data-testid="field-cost"
        />
      </label>
      <button type="submit" data-testid="submit-request">
        Submit request
      </button>
    </form>
  );
};
