import React from "react";
import { SessionDetails } from "../cycle/SessionDetails.jsx";
import { Button } from "../cycle/ui.jsx";
import { Icon } from "../../visuals.jsx";

export function PersonalPlanDetail({ plan, onBack, onEdit, onAdd, onView, onStart }) {
  const session = { ...plan, source: "个人计划", sets: 1 };
  return <SessionDetails
    session={session}
    back={onBack}
    action={<Button secondary onClick={onEdit}><Icon name="edit" className="lb-icon-inline lb-icon-emphasis"/>编辑计划</Button>}
    prescription={() => "1 组"}
    onView={exercise => onView(exercise.id)}
    footer={<>
      {onAdd && <Button secondary onClick={onAdd}>添加动作</Button>}
      <Button onClick={() => onStart(plan.exercises)}>开始训练</Button>
    </>}
  />;
}
