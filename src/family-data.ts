import { useEffect, useState } from "react";

export type ChildRecord = { id: string; name: string; gender: string; present: string; age: string; birthdayWish: string; likes: string; dislikes: string; strength: string; growthArea: string; observation: string; nice: boolean };
const key="borealis-children";
export const blankChild=():ChildRecord=>({id:crypto.randomUUID(),name:"",gender:"",present:"",age:"",birthdayWish:"",likes:"",dislikes:"",strength:"",growthArea:"",observation:"",nice:true});
export const loadChildren=():ChildRecord[]=>{try{return JSON.parse(localStorage.getItem(key)||"[]") as ChildRecord[]}catch{return[]}};
export const saveChildren=(children:ChildRecord[])=>{localStorage.setItem(key,JSON.stringify(children));window.dispatchEvent(new Event("borealis-children"))};
export function useElfChildren(){const [children,setChildren]=useState<ChildRecord[]>(loadChildren);useEffect(()=>{const refresh=()=>setChildren(loadChildren());window.addEventListener("borealis-children",refresh);return()=>window.removeEventListener("borealis-children",refresh)},[]);return{children,save:saveChildren}}

export type ElfProfile = { name: string; role: string; signature: string };
const elfKey="borealis-elf-profile";
const defaultElf:ElfProfile={name:"",role:"Field Elf",signature:""};
export const loadElf=():ElfProfile=>{try{return {...defaultElf,...JSON.parse(localStorage.getItem(elfKey)||"{}")} as ElfProfile}catch{return defaultElf}};
export const saveElf=(elf:ElfProfile)=>{localStorage.setItem(elfKey,JSON.stringify(elf));window.dispatchEvent(new Event("borealis-elf-profile"))};
export function useElfProfile(){const [elf,setElf]=useState<ElfProfile>(loadElf);useEffect(()=>{const refresh=()=>setElf(loadElf());window.addEventListener("borealis-elf-profile",refresh);return()=>window.removeEventListener("borealis-elf-profile",refresh)},[]);return{elf,save:saveElf}}
