
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Settings</h1>
        <p className="text-muted-foreground">
          Manage your school's settings and preferences.
        </p>
      </div>
      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile">School Profile</TabsTrigger>
          <TabsTrigger value="roles">Roles & Permissions</TabsTrigger>
          <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
        </TabsList>
        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>School Profile</CardTitle>
              <CardDescription>
                Update your school's public information.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="school-name">School Name</Label>
                <Input
                  id="school-name"
                  defaultValue="Asquala International Academy"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="school-address">Address</Label>
                <Textarea
                  id="school-address"
                  defaultValue="123 Education Lane, Addis Ababa, Ethiopia"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <Label htmlFor="school-email">Contact Email</Label>
                    <Input id="school-email" type="email" defaultValue="contact@asquala.edu" />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="school-phone">Contact Phone</Label>
                    <Input id="school-phone" type="tel" defaultValue="+251 11 123 4567" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="school-logo">School Logo</Label>
                <Input id="school-logo" type="file" />
                <p className="text-sm text-muted-foreground">
                  Upload a PNG or JPG file. Recommended size: 200x50px.
                </p>
              </div>
            </CardContent>
            <CardFooter>
              <Button>Save Changes</Button>
            </CardFooter>
          </Card>
        </TabsContent>
        <TabsContent value="roles">
            <Card>
                <CardHeader>
                    <CardTitle>Roles & Permissions</CardTitle>
                    <CardDescription>
                        Manage user roles and what they can access.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-center py-16 text-muted-foreground">
                        <p>Roles & Permissions management coming soon.</p>
                    </div>
                </CardContent>
            </Card>
        </TabsContent>
         <TabsContent value="curriculum">
            <Card>
                <CardHeader>
                    <CardTitle>Curriculum Settings</CardTitle>
                    <CardDescription>
                        Configure subjects and elective classes.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-center py-16 text-muted-foreground">
                        <p>Curriculum settings management coming soon.</p>
                    </div>
                </CardContent>
            </Card>
        </TabsContent>
         <TabsContent value="integrations">
            <Card>
                <CardHeader>
                    <CardTitle>Integrations</CardTitle>
                    <CardDescription>
                        Connect with external services like SMS and payment gateways.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-center py-16 text-muted-foreground">
                        <p>Integrations management coming soon.</p>
                    </div>
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
