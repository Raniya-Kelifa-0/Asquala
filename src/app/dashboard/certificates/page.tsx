import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Award, Download } from "lucide-react";

export default function CertificatesPage() {
  const certificates = [
    { id: 1, title: "Certificate of Completion: Introduction to Computer Science", date: "June 2024" },
    { id: 2, title: "Certificate of Achievement: Top Performer in Physics", date: "May 2024" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Certificates</h1>
        <p className="text-muted-foreground">
          View and download your earned certificates and awards.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Available Certificates</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {certificates.map((cert) => (
              <div key={cert.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-lg border bg-muted/50">
                <div className="flex items-start gap-4">
                    <div className="p-2 bg-secondary text-secondary-foreground rounded-full mt-1">
                        <Award className="h-5 w-5" />
                    </div>
                    <div>
                        <h3 className="font-semibold">{cert.title}</h3>
                        <p className="text-sm text-muted-foreground">Issued: {cert.date}</p>
                    </div>
                </div>
                <Button variant="outline">
                    <Download className="mr-2 h-4 w-4" />
                    Download
                </Button>
              </div>
            ))}
             {certificates.length === 0 && (
              <div className="text-center py-16 text-muted-foreground">
                <p>You have not earned any certificates yet.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
