import React from 'react'

const Login = () => {
    const doSubmission = async (e) => {
        e.preventDefault();
        const response = await fetch("http://localhost:5000/api/v1/auth/login", {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        const json = await response.json()
        console.log(json);
    }
  return (
    <div>
      <form onSubmit={doSubmission}>
  <div className="mb-3">
    <label htmlFor="email" className="form-label">Email address</label>
    <input type="email" className="form-control" id="email" name="email" aria-describedby="emailHelp"/>
    
  </div>
  <div className="mb-3">
    <label htmlFor="password" className="form-label">Password</label>
    <input type="password" className="form-control" id="password" name="password"/>
  </div>

  <button type="submit" className="btn-solid theme-primary" >Submit</button>
</form>
    </div>
  )
}

export default Login;
