import { database } from './database';
import { dataStore } from './store';
import { dailyAttendance } from './attendance-engine';
import { normalizeWorkPolicy } from './policy-rules';

export async function attendanceSource(allPeople: Awaited<ReturnType<typeof dataStore.getPersonnel>>) {
 const [logs,requests,shifts,holidays,settings,rawPolicies,shiftRevisions,assignments]=await Promise.all([dataStore.getAttendanceLogs(),dataStore.getRequests(),dataStore.getShifts(),dataStore.getHolidays(),dataStore.getRequestSettings(),dataStore.getWorkPolicies(),database().shiftRevision.findMany(),database().shiftAssignmentRevision.findMany()]);
 const policies=rawPolicies.map(normalizeWorkPolicy);
 const context = { logs, requests, shifts, holidays, settings, shiftRevisions, assignments, allPersonnel: allPeople, allRequests: requests };
 function forPerson(person: typeof allPeople[number], from: string, to: string) {
  const policy = policies.find(p => p.id === person.workPolicyId) ?? null;
  return { policy, rows: dailyAttendance({ ...context, person, policy }, from, to) };
 }
 return { logs, requests, holidays, forPerson };
}
