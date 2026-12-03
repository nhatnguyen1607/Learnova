import Link from "next/link";
export default function Home() {
  return <main><h1>Learnova</h1><Link href="/dao-ham">Đạo hàm</Link>{" · "}
    <Link href="/nem-xien">Ném xiên</Link></main>;
}