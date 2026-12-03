// Function to handle sign-in process
async function signIn() {
  var email = $("#email").val();
  var password = $("#password").val();

  // Basic validation
  if (!email || !password) {
    alertErrorMessage("Please enter both email/contact number and password.");
    return;
  }

  // Encrypt the password
  //var encryptedPassword = await encryptData(password);

  var encryptedPassword = "akTmA_HAgLcCoW5RSkWqsgneMnxA96voF2jBySYPecU";

  // Prepare the data to be sent to the server
  var data = {
    email: email,
    password: password,
    fcm_token: fcm_device_token,
    device_info: getDeviceInfo(),
  };

  // Send the data to the server using RequestHandler
  try {
    var result = await RequestHandler.post(
      apiCallUrl + "adminLogin",
      data,
      "login"
    );

    if (result.status) {
      var responseData = result.data.login;
      alertSuccessMessage(result.message);
      $("#token").val(responseData.token);
      $("#loginUserId").val(responseData.loginUserId);
      $("#loginUserRole").val(responseData.loginUserRole);
      $("#loginUserName").val(responseData.loginUserName);
      $("#roleName").val(responseData.roleName);
      if (result.data.hospital_id) {
        $("#hospitalId").val(result.data.hospital_id);
      }
      document.getElementById("hiddenForm").submit();
    }
  } catch (error) {
    alertErrorMessage(error.message);
    return false;
  }
}

requestPermission();