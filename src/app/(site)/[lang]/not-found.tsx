import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="section">
      <div className="container-x max-w-xl text-center">
        <p className="text-7xl font-bold text-accent">404</p>
        <h1 className="mt-4 text-2xl font-bold">Страница не найдена · Барак табылган жок</h1>
        <Link href="/" className="btn-primary mt-8">
          ← TechShop
        </Link>
      </div>
    </section>
  );
}
