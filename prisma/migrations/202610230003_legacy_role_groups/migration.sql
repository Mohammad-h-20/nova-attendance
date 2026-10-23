UPDATE "Role" r SET "groupId"=g.id FROM "DepartmentGroup" g WHERE r."groupId" IS NULL AND r."groupName"=g.name;
