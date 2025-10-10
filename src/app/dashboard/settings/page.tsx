
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function StudentSettingsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Settings</h1>
        <p className="text-muted-foreground">
          Manage your account and notification preferences.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>
            Customize the look and feel of your dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
                <Label htmlFor="theme" className="font-medium">
                Interface Theme
                </Label>
                <ThemeSwitcher />
            </div>
        </CardContent>
      </Card>

       <Card>
        <CardHeader>
          <CardTitle>Notification Settings</CardTitle>
          <CardDescription>
            Choose how you want to be notified.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                    <Label htmlFor="grade-notifications" className="font-medium">
                        Grade Updates
                    </Label>
                    <p className="text-sm text-muted-foreground">Receive a notification when a new grade is posted.</p>
                </div>
                <Switch id="grade-notifications" defaultChecked />
            </div>
             <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                    <Label htmlFor="announcement-notifications" className="font-medium">
                        School Announcements
                    </Label>
                    <p className="text-sm text-muted-foreground">Get notified about important school-wide news.</p>
                </div>
                <Switch id="announcement-notifications" defaultChecked />
            </div>
        </CardContent>
      </Card>

    </div>
  );
}
