import {matchesExerciseSearch} from './search.js';
import taxonomy from './taxonomy.json' with {type:'json'};
export const primaryMuscles=e=>e.primaryMuscles||[];
export const trainingRegions=e=>e.trainingRegions||[];
export const muscleOptions=()=>taxonomy.muscles;
export const toggleValue=(values,value)=>values.includes(value)?values.filter(x=>x!==value):[...values,value];
export function filterValues(filters={}){return {muscles:filters.muscles??(filters.muscle?[filters.muscle]:[]),equipment:filters.equipmentValues??(filters.equipment?[filters.equipment]:[])};}
export function filterExercises(exercises,filters={},translate=x=>x){
 const {muscles,equipment}=filterValues(filters);
 return exercises.filter(e=>(!muscles.length||primaryMuscles(e).some(m=>muscles.includes(m)))&&(!equipment.length||(e.equipmentTags||[e.equipment]).some(g=>equipment.includes(g)))&&matchesExerciseSearch(e,filters.search,translate(e.name)));
}
