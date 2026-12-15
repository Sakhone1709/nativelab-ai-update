import {LegalPage} from "@/components/legal-page";
export default function Page({params}:{params:Promise<{locale:string}>}) {return <LegalPage params={params} kind="privacy"/>;}
