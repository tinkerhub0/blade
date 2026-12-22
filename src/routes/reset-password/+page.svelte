<script lang="ts">
  import PasswordForm from "#lib/components/PasswordForm.svelte";
  import PasswordScreen from "#lib/components/PasswordScreen.svelte";
</script>

<PasswordScreen title="Pick a new password" intro="You’re signed in. Set a password for next time.">
  <PasswordForm action="?/save" field="password" button="Save and go to dashboard" />
</PasswordScreen>
