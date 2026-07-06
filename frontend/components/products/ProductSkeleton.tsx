import { Card, CardContent, CardFooter } from '../ui/card';

export default function ProductSkeleton() {
  return (
    <Card className="h-full overflow-hidden border-transparent bg-card flex flex-col animate-pulse">
      <div className="relative aspect-[4/3] bg-muted w-full" />
      
      <CardContent className="p-4 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-4">
          <div className="h-5 bg-muted rounded w-2/3" />
          <div className="h-5 bg-muted rounded w-12 ml-2 shrink-0" />
        </div>
        
        <div className="space-y-2 mb-4 flex-1">
          <div className="h-4 bg-muted rounded w-full" />
          <div className="h-4 bg-muted rounded w-4/5" />
        </div>
        
        <div className="mt-auto">
          <div className="h-6 bg-muted rounded w-1/3" />
        </div>
      </CardContent>
      
      <CardFooter className="p-4 pt-0">
        <div className="h-10 bg-muted rounded w-full" />
      </CardFooter>
    </Card>
  );
}
