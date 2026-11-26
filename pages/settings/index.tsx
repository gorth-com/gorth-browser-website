import { Link } from "@gorth-com/primitive/cores/tanstack/router";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@gorth-com/primitive/default/card";
import { Button } from "@gorth-com/primitive/custom/button";
import { ModeSwitcher } from "@gorth-com/primitive/element/mode-toggle";
import { Customizer } from "@gorth-com/primitive/element/customizer";
import { SettingsLayout } from "@/layouts/settings";

export default function SettingsPage() {
  return (
    <SettingsLayout>
      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>
            Choose your theme and customize the website layout.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-4">
          <ModeSwitcher />
          <Customizer />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Browser backups</CardTitle>
          <CardDescription>
            Manage your saved browser data and restore points.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button nativeButton={false} render={<Link to="/account/sync" />}>
            Manage backups
          </Button>
        </CardContent>
      </Card>
    </SettingsLayout>
  );
}
