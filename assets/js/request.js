const RequestHandler = {
  get: async function (url) {
    try {
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + authorisedTokens,
        },
      });
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      return await response.json();
    } catch (error) {
      console.error("Error during GET request:", error);
      throw error;
    }
  },
  post: async function (url, data, requestType = "") {
    try {
      let headers = {
        "Content-Type": "application/json",
      };

      if (requestType !== "login") {
        headers["Authorization"] = "Bearer " + authorisedTokens;
      }

      const response = await fetch(url, {
        method: "POST",
        headers: headers,
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        let errorMessage = "An error occurred";
        if (response.status != 200) {
          const responseData = await response.json();
          if (responseData && responseData.error) {
            errorMessage = responseData.error;
            errorMessage = errorMessage.split(", ").join(",\n");
          }
          throw new Error(errorMessage);
        }
      }

      return await response.json();
    } catch (error) {
      console.error("Error during POST request:", error);
      throw error;
    }
  },
  put: async function (url, data) {
    try {
      const response = await fetch(url, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + authorisedTokens,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        let errorMessage = "An error occurred";
        if (response.status != 200) {
          const responseData = await response.json();
          if (responseData && responseData.error) {
            errorMessage = responseData.error;
            errorMessage = errorMessage.split(", ").join(",\n");
          }
          throw new Error(errorMessage);
        }
      }
      return await response.json();
    } catch (error) {
      console.error("Error during PUT request:", error);
      throw error;
    }
  },
  delete: async function (url, data) {
    try {
      const response = await fetch(url, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + authorisedTokens,
        },
      });
        
      const result = await response.json(); // Always read the JSON body
      if (!response.ok) {
        throw new Error(result.error || "Unknown error occurred");
      }
      return result;
    } catch (error) {
      console.error("Error during DELETE request:", error);
      throw error;
    }
  },
};
