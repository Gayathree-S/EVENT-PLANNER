from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [("planner", "0001_initial")]

    operations = [
        migrations.RenameField(
            model_name="eventplan",
            old_name="ai_model",
            new_name="plan_source",
        ),
    ]
