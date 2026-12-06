interface PageHeaderProps {
  title: string;
}

export default function PageHeader({ title }: PageHeaderProps) {
  return <h1 className="mb-6 font-serif text-3xl">{title}</h1>;
}
